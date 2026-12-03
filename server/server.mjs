// Servidor do Calis30: serve o app e a API de login. Sem dependências (Node 22.5+ com node:sqlite).
import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const env = process.env;
const PORT = Number(env.PORT || 8031);
const SECURE = env.COOKIE_SECURE === '1'; // ligar em produção (https)
const cfg = {
  googleClientId: env.GOOGLE_CLIENT_ID || '',
  appleClientId: env.APPLE_CLIENT_ID || '', // Services ID da Apple
  appleRedirect: env.APPLE_REDIRECT_URI || '',
  sms: !!(env.TWILIO_SID && env.TWILIO_TOKEN && env.TWILIO_FROM),
  mail: !!(env.RESEND_API_KEY && env.MAIL_FROM),
  appUrl: (env.APP_URL || `http://localhost:${PORT}`).replace(/\/$/, ''),
};

const db = new DatabaseSync(env.DB_PATH || path.join(ROOT, 'server', 'calis30.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, name TEXT NOT NULL DEFAULT '', email TEXT UNIQUE, phone TEXT UNIQUE,
  password_hash TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')));
CREATE TABLE IF NOT EXISTS identities(provider TEXT NOT NULL, subject TEXT NOT NULL, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  PRIMARY KEY(provider, subject));
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS otp(phone TEXT PRIMARY KEY, code_hash TEXT NOT NULL, expires_at INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS resets(token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS backups(user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, data TEXT NOT NULL, updated_at INTEGER NOT NULL);`);
// Limpa sessões e códigos vencidos ao subir e a cada hora.
const sweep = () => { const t = Date.now(); for (const q of ['DELETE FROM sessions WHERE expires_at<?', 'DELETE FROM otp WHERE expires_at<?', 'DELETE FROM resets WHERE expires_at<?']) db.prepare(q).run(t); };
sweep(); setInterval(sweep, 3600e3).unref();

const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const now = () => Date.now();
const DAY = 864e5;

// Senha: scrypt com sal por usuário.
function hashPassword(pw) { const salt = crypto.randomBytes(16); return 's1$' + salt.toString('hex') + '$' + crypto.scryptSync(pw, salt, 32).toString('hex'); }
function checkPassword(pw, stored) {
  if (!stored) return false; const [, salt, h] = stored.split('$');
  return crypto.timingSafeEqual(Buffer.from(h, 'hex'), crypto.scryptSync(pw, Buffer.from(salt, 'hex'), 32));
}

// Limite simples por IP e ação, em memória.
const hits = new Map();
function limited(key, max, windowMs) {
  const t = now(), a = (hits.get(key) || []).filter(x => t - x < windowMs); a.push(t); hits.set(key, a); return a.length > max;
}

function newSession(res, userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  db.prepare('INSERT INTO sessions VALUES(?,?,?)').run(sha(token), userId, now() + 30 * DAY);
  res.setHeader('Set-Cookie', `c30s=${token}; HttpOnly; Path=/; SameSite=Lax; Max-Age=${30 * 86400}${SECURE ? '; Secure' : ''}`);
}
async function sendMail(to, subject, text) {
  if (!cfg.mail) { console.log(`[E-mail de desenvolvimento] para ${to}: ${subject}\n${text}`); return; }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST', headers: { Authorization: 'Bearer ' + env.RESEND_API_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from: env.MAIL_FROM, to, subject, text }),
  });
  if (!r.ok) throw new Error('mail');
}
function currentUser(req) {
  const m = /(?:^|;\s*)c30s=([\w-]+)/.exec(req.headers.cookie || ''); if (!m) return null;
  const row = db.prepare('SELECT u.id,u.name,u.email,u.phone FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>?').get(sha(m[1]), now());
  if (!row) return null;
  row.providers = db.prepare('SELECT provider FROM identities WHERE user_id=?').all(row.id).map(r => r.provider);
  return row;
}

// Tokens de Google e Apple: JWT RS256 conferido com as chaves públicas do provedor.
const jwks = {};
async function keysFor(url) {
  const c = jwks[url]; if (c && now() - c.at < 3600e3) return c.keys;
  const r = await fetch(url); if (!r.ok) throw new Error('jwks'); const { keys } = await r.json(); jwks[url] = { at: now(), keys }; return keys;
}
async function verifyJwt(token, { jwksUrl, issuers, aud }) {
  const [h, p, s] = String(token).split('.'); if (!s) throw new Error('token');
  const head = JSON.parse(Buffer.from(h, 'base64url')), body = JSON.parse(Buffer.from(p, 'base64url'));
  if (head.alg !== 'RS256') throw new Error('alg');
  const jwk = (await keysFor(jwksUrl)).find(k => k.kid === head.kid); if (!jwk) throw new Error('kid');
  const ok = crypto.verify('RSA-SHA256', Buffer.from(h + '.' + p), crypto.createPublicKey({ key: jwk, format: 'jwk' }), Buffer.from(s, 'base64url'));
  if (!ok || !issuers.includes(body.iss) || body.aud !== aud || body.exp * 1000 < now()) throw new Error('claims');
  return body;
}

// Acha ou cria o usuário de um provedor; liga por e-mail confirmado quando já existe conta.
function userForIdentity(provider, sub, email, name) {
  const id = db.prepare('SELECT user_id FROM identities WHERE provider=? AND subject=?').get(provider, sub);
  if (id) return id.user_id;
  let u = email ? db.prepare('SELECT id FROM users WHERE email=?').get(email) : null;
  if (!u) u = { id: Number(db.prepare('INSERT INTO users(name,email) VALUES(?,?)').run(name || '', email || null).lastInsertRowid) };
  db.prepare('INSERT INTO identities VALUES(?,?,?)').run(provider, sub, u.id);
  return u.id;
}

const normEmail = e => String(e || '').trim().toLowerCase();
const validEmail = e => /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/.test(e);
function normPhone(p) { let d = String(p || '').replace(/\D/g, ''); if (d.length === 10 || d.length === 11) d = '55' + d; return /^\d{12,15}$/.test(d) ? '+' + d : null; }

async function sendSms(to, text) {
  if (!cfg.sms) { console.log(`[SMS de desenvolvimento] para ${to}: ${text}`); return; }
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${env.TWILIO_SID}/Messages.json`, {
    method: 'POST', headers: { Authorization: 'Basic ' + Buffer.from(env.TWILIO_SID + ':' + env.TWILIO_TOKEN).toString('base64') },
    body: new URLSearchParams({ To: to, From: env.TWILIO_FROM, Body: text }),
  });
  if (!r.ok) throw new Error('sms');
}

const routes = {
  'GET /api/config': () => [200, { google: cfg.googleClientId, apple: cfg.appleClientId ? { clientId: cfg.appleClientId, redirectURI: cfg.appleRedirect } : null, smsDev: !cfg.sms, mailDev: !cfg.mail }],
  'GET /api/me': (b, req) => [200, { user: currentUser(req) }],
  'POST /api/logout': (b, req, res) => {
    const m = /(?:^|;\s*)c30s=([\w-]+)/.exec(req.headers.cookie || ''); if (m) db.prepare('DELETE FROM sessions WHERE token_hash=?').run(sha(m[1]));
    res.setHeader('Set-Cookie', 'c30s=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0'); return [200, { ok: true }];
  },
  'POST /api/email/register': (b, req, res) => {
    const email = normEmail(b.email), name = String(b.name || '').trim().slice(0, 40), pw = String(b.password || '');
    if (!validEmail(email)) return [400, { error: 'E-mail inválido.' }];
    if (pw.length < 8 || pw.length > 200) return [400, { error: 'A senha precisa ter pelo menos 8 caracteres.' }];
    const old = db.prepare('SELECT id,password_hash FROM users WHERE email=?').get(email);
    if (old) return [409, { error: old.password_hash ? 'Esse e-mail já tem conta. Entre com a senha.' : 'Esse e-mail já entrou pelo Google ou Apple. Use o mesmo botão.' }];
    const id = Number(db.prepare('INSERT INTO users(name,email,password_hash) VALUES(?,?,?)').run(name, email, hashPassword(pw)).lastInsertRowid);
    newSession(res, id); return [201, { ok: true }];
  },
  'POST /api/email/login': (b, req, res) => {
    const email = normEmail(b.email);
    if (limited('login:' + email, 8, 15 * 60e3)) return [429, { error: 'Muitas tentativas com esse e-mail. Espere 15 minutos ou troque a senha.' }];
    const u = db.prepare('SELECT id,password_hash FROM users WHERE email=?').get(email);
    if (!u || !checkPassword(String(b.password || ''), u.password_hash)) return [401, { error: 'E-mail ou senha incorretos.' }];
    newSession(res, u.id); return [200, { ok: true }];
  },
  // Esqueci a senha: sempre responde igual, para não revelar quais e-mails têm conta.
  'POST /api/email/forgot': async (b, req) => {
    const email = normEmail(b.email); if (!validEmail(email)) return [400, { error: 'E-mail inválido.' }];
    if (limited('forgot:' + email, 3, 60 * 60e3) || limited('forgotip:' + req.socket.remoteAddress, 10, 60 * 60e3)) return [429, { error: 'Muitos pedidos. Tente de novo mais tarde.' }];
    const u = db.prepare('SELECT id FROM users WHERE email=?').get(email);
    if (u) {
      const token = crypto.randomBytes(32).toString('base64url');
      db.prepare('DELETE FROM resets WHERE user_id=?').run(u.id);
      db.prepare('INSERT INTO resets VALUES(?,?,?)').run(sha(token), u.id, now() + 60 * 60e3);
      await sendMail(email, 'Calis30: troca de senha', `Para criar uma senha nova, abra este link (vale por 1 hora):\n${cfg.appUrl}/#reset=${token}\n\nSe não foi você, ignore este e-mail.`);
    }
    return [200, { ok: true }];
  },
  'POST /api/email/reset': (b, req, res) => {
    const pw = String(b.password || ''); if (pw.length < 8 || pw.length > 200) return [400, { error: 'A senha precisa ter pelo menos 8 caracteres.' }];
    const r = db.prepare('SELECT user_id FROM resets WHERE token_hash=? AND expires_at>?').get(sha(String(b.token || '')), now());
    if (!r) return [400, { error: 'Link vencido ou já usado. Peça outro.' }];
    db.prepare('UPDATE users SET password_hash=? WHERE id=?').run(hashPassword(pw), r.user_id);
    db.prepare('DELETE FROM resets WHERE user_id=?').run(r.user_id);
    db.prepare('DELETE FROM sessions WHERE user_id=?').run(r.user_id); // derruba sessões antigas
    newSession(res, r.user_id); return [200, { ok: true }];
  },
  'POST /api/me/name': (b, req) => {
    const u = currentUser(req); if (!u) return [401, { error: 'Entre de novo.' }];
    db.prepare('UPDATE users SET name=? WHERE id=?').run(String(b.name || '').trim().slice(0, 40), u.id); return [200, { ok: true }];
  },
  'POST /api/me/delete': (b, req, res) => {
    const u = currentUser(req); if (!u) return [401, { error: 'Entre de novo.' }];
    db.prepare('DELETE FROM users WHERE id=?').run(u.id);
    res.setHeader('Set-Cookie', 'c30s=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0'); return [200, { ok: true }];
  },
  // Cópia dos treinos e do perfil na conta, para trocar de aparelho sem perder nada.
  'GET /api/backup': (b, req) => {
    const u = currentUser(req); if (!u) return [401, { error: 'Entre de novo.' }];
    const r = db.prepare('SELECT data,updated_at FROM backups WHERE user_id=?').get(u.id);
    return [200, r ? { data: JSON.parse(r.data), updatedAt: r.updated_at } : { data: null }];
  },
  'POST /api/backup': (b, req) => {
    const u = currentUser(req); if (!u) return [401, { error: 'Entre de novo.' }];
    const data = JSON.stringify(b.data ?? null); if (data.length > 9e5) return [413, { error: 'Cópia grande demais.' }];
    const t = now(); db.prepare('INSERT INTO backups VALUES(?,?,?) ON CONFLICT(user_id) DO UPDATE SET data=excluded.data, updated_at=excluded.updated_at').run(u.id, data, t);
    return [200, { ok: true, updatedAt: t }];
  },
  'POST /api/phone/start': async (b, req) => {
    const phone = normPhone(b.phone); if (!phone) return [400, { error: 'Número inválido. Use DDD + número.' }];
    if (limited('sms:' + phone, 3, 15 * 60e3) || limited('smsip:' + req.socket.remoteAddress, 10, 60 * 60e3)) return [429, { error: 'Muitos códigos pedidos. Tente de novo mais tarde.' }];
    const code = String(crypto.randomInt(0, 1e6)).padStart(6, '0');
    db.prepare('INSERT OR REPLACE INTO otp VALUES(?,?,?,0)').run(phone, sha(phone + code), now() + 10 * 60e3);
    await sendSms(phone, `Calis30: seu código é ${code}. Vale por 10 minutos.`);
    return [200, { ok: true, phone }];
  },
  'POST /api/phone/verify': (b, req, res) => {
    const phone = normPhone(b.phone), code = String(b.code || '').replace(/\D/g, '');
    const o = phone && db.prepare('SELECT * FROM otp WHERE phone=?').get(phone);
    if (!o || o.expires_at < now() || o.tries >= 5) return [400, { error: 'Código expirado. Peça outro.' }];
    if (!crypto.timingSafeEqual(Buffer.from(o.code_hash), Buffer.from(sha(phone + code)))) {
      db.prepare('UPDATE otp SET tries=tries+1 WHERE phone=?').run(phone); return [400, { error: 'Código incorreto.' }];
    }
    db.prepare('DELETE FROM otp WHERE phone=?').run(phone);
    let u = db.prepare('SELECT id FROM users WHERE phone=?').get(phone);
    if (!u) u = { id: Number(db.prepare('INSERT INTO users(phone) VALUES(?)').run(phone).lastInsertRowid) };
    newSession(res, u.id); return [200, { ok: true }];
  },
  'POST /api/google': async (b, req, res) => {
    if (!cfg.googleClientId) return [503, { error: 'Login com Google não configurado.' }];
    const t = await verifyJwt(b.credential, { jwksUrl: 'https://www.googleapis.com/oauth2/v3/certs', issuers: ['accounts.google.com', 'https://accounts.google.com'], aud: cfg.googleClientId });
    newSession(res, userForIdentity('google', t.sub, t.email_verified ? normEmail(t.email) : null, t.name)); return [200, { ok: true }];
  },
  'POST /api/apple': async (b, req, res) => {
    if (!cfg.appleClientId) return [503, { error: 'Login com Apple não configurado.' }];
    const t = await verifyJwt(b.id_token, { jwksUrl: 'https://appleid.apple.com/auth/keys', issuers: ['https://appleid.apple.com'], aud: cfg.appleClientId });
    const verified = t.email_verified === true || t.email_verified === 'true';
    const name = [b.user?.name?.firstName, b.user?.name?.lastName].filter(Boolean).join(' ').slice(0, 40); // a Apple só manda o nome no primeiro login
    newSession(res, userForIdentity('apple', t.sub, verified ? normEmail(t.email) : null, name)); return [200, { ok: true }];
  },
};

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.webp': 'image/webp', '.json': 'application/json', '.svg': 'image/svg+xml' };
function serveStatic(req, res) {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT + path.sep) || f.includes(`${path.sep}server${path.sep}`) || path.basename(f).startsWith('.')) { res.writeHead(404).end(); return; }
  fs.readFile(f, (e, data) => { if (e) { res.writeHead(404).end(); return; } res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream' }).end(data); });
}

http.createServer(async (req, res) => {
  const key = req.method + ' ' + new URL(req.url, 'http://x').pathname, fn = routes[key];
  if (!fn) return serveStatic(req, res);
  const send = (code, obj) => res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }).end(JSON.stringify(obj));
  try {
    let body = {};
    if (req.method === 'POST') {
      if (!String(req.headers['content-type']).startsWith('application/json')) return send(415, { error: 'JSON esperado.' });
      if (limited('ip:' + req.socket.remoteAddress, 30, 60e3)) return send(429, { error: 'Muitas tentativas. Espere um minuto.' });
      let raw = ''; for await (const c of req) { raw += c; if (raw.length > 1e6) return send(413, { error: 'Pedido grande demais.' }); }
      body = JSON.parse(raw || '{}');
    }
    const [code, obj] = await fn(body, req, res); send(code, obj);
  } catch (e) { console.error(key, e.message); send(400, { error: 'Não foi possível entrar. Tente de novo.' }); }
}).listen(PORT, () => console.log(`Calis30 em http://localhost:${PORT} (SMS ${cfg.sms ? 'Twilio' : 'de desenvolvimento'}, e-mail ${cfg.mail ? 'Resend' : 'de desenvolvimento'}: sem as chaves, códigos e links aparecem aqui no terminal)`));
