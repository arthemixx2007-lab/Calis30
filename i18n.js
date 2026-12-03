'use strict';

// Idiomas. O app é escrito em português; esta camada troca o texto que aparece na tela
// usando os dicionários em i18n/<idioma>.json. Números viram {n} na busca e voltam no lugar.
(() => {
  const LANGS = {pt: ['Português', 'pt-BR'], en: ['English', 'en'], es: ['Español', 'es'], ja: ['日本語', 'ja'], zh: ['中文', 'zh-CN']};
  const KEY = 'calis30-idioma', ATTRS = ['aria-label', 'placeholder', 'alt', 'title'];
  const NUM = /\d+(?:[.,]\d+)?/g;
  const original = new WeakMap();
  let lang = pick(), dict = {}, busy = false, revision = 0;

  function pick() {
    try { const s = localStorage.getItem(KEY); if (LANGS[s]) return s; } catch (e) {}
    const n = (navigator.language || 'pt').slice(0, 2).toLowerCase();
    return LANGS[n] ? n : 'pt';
  }

  // Busca exata; se não houver, tenta por partes separadas por " · ".
  function tr(text) {
    if (lang === 'pt' || !text) return text;
    const lead = text.match(/^\s*/)[0], tail = text.match(/\s*$/)[0], core = text.trim();
    if (!core) return text;
    const one = s => {
      const nums = s.match(NUM) || [], key = s.replace(NUM, '{n}'), hit = dict[key];
      if (typeof hit !== 'string') return null;
      let i = 0;
      // {n} usa os números em ordem; {n2} pega o segundo número, para idiomas que invertem a frase.
      return hit.replace(/\{n(\d)?\}/g, (_, pos) => (pos ? nums[pos - 1] : nums[i++]) ?? '');
    };
    let out = one(core);
    if (out === null && core.includes(' · ')) {
      const parts = core.split(' · ').map(p => one(p) ?? p);
      out = parts.join(' · ');
    }
    return out === null ? text : lead + out + tail;
  }
  window.c30t = tr;

  function apply(root) {
    if (busy) return;
    busy = true;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walk.nextNode())) {
      const p = n.parentElement;
      if (!p || p.closest('script,style,[data-no-i18n]')) continue;
      const pt = original.has(n) && original.get(n).out === n.nodeValue ? original.get(n).pt : n.nodeValue;
      const out = tr(pt);
      original.set(n, {pt, out});
      if (n.nodeValue !== out) n.nodeValue = out;
    }
    const els = root.querySelectorAll ? root.querySelectorAll(ATTRS.map(a => `[${a}]`).join(',')) : [];
    for (const el of els) {
      if (el.closest('[data-no-i18n]')) continue;
      for (const a of ATTRS) {
        if (!el.hasAttribute(a)) continue;
        const keep = 'data-pt-' + a, cur = el.getAttribute(a);
        if (!el.hasAttribute(keep) || el.getAttribute('data-out-' + a) !== cur) el.setAttribute(keep, cur);
        const out = tr(el.getAttribute(keep));
        el.setAttribute('data-out-' + a, out);
        if (cur !== out) el.setAttribute(a, out);
      }
    }
    busy = false;
  }

  async function load(l) {
    if (l === 'pt') return {};
    try {
      const r = await fetch(`./i18n/${l}.json`);
      return r.ok ? await r.json() : {};
    } catch (e) { return {}; }
  }

  async function setLang(l) {
    lang = LANGS[l] ? l : 'pt';
    try { localStorage.setItem(KEY, lang); } catch (e) {}
    document.documentElement.lang = LANGS[lang][1];
    const token = ++revision;
    dict = {};
    const next = await load(lang);
    if (token !== revision) return;
    dict = next;
    apply(document.body);
    const sel = document.getElementById('langSel');
    if (sel) sel.value = lang;
  }

  // Datas formatadas em pt-BR passam a sair no idioma escolhido.
  const toDate = Date.prototype.toLocaleDateString;
  Date.prototype.toLocaleDateString = function (loc, opt) {
    return toDate.call(this, loc === 'pt-BR' ? LANGS[lang][1] : loc, opt);
  };
  for (const f of ['alert', 'confirm']) {
    const base = window[f];
    window[f] = msg => base.call(window, tr(String(msg)));
  }

  new MutationObserver(list => {
    if (busy || lang === 'pt') return;
    for (const m of list) {
      if (m.type === 'characterData') apply(m.target.parentNode || document.body);
      else m.addedNodes.forEach(node => node.nodeType === 1 ? apply(node) : node.nodeType === 3 && node.parentNode && apply(node.parentNode));
      if (m.type === 'attributes') apply(m.target);
    }
  }).observe(document.body, {childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS});

  // Seletor no topo, ao lado do botão de tema.
  const btn = document.getElementById('themeOpen');
  if (btn) {
    const sel = document.createElement('select');
    sel.id = 'langSel';
    sel.dataset.noI18n = '';
    sel.setAttribute('aria-label', 'Idioma / Language');
    sel.className = 'langsel';
    sel.innerHTML = Object.entries(LANGS).map(([k, [name]]) => `<option value="${k}">${name}</option>`).join('');
    sel.value = lang;
    sel.onchange = () => setLang(sel.value);
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;gap:6px;align-items:center';
    btn.replaceWith(wrap);
    wrap.append(sel, btn);
  }
  setLang(lang);
})();
