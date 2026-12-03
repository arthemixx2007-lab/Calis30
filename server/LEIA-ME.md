# Servidor de login do Calis30

Node 22.5 ou mais novo, sem dependências. Banco SQLite em `server/calis30.db` (criado sozinho, fora do Git).

```bash
cp server/exemplo.env server/.env
node --env-file=server/.env server/server.mjs
```

Abre em http://localhost:8031 e serve o app junto com a API. O login é opcional: sem servidor, o app funciona como antes e mostra "Login indisponível".

| Forma | O que precisa |
|---|---|
| E-mail e senha | Nada. Senha guardada com scrypt. |
| Celular (SMS) | Conta Twilio (`TWILIO_SID`, `TWILIO_TOKEN`, `TWILIO_FROM`). Sem ela, o código aparece no terminal. |
| Google | `GOOGLE_CLIENT_ID` do Google Cloud, com a origem do app autorizada. |
| Apple | Conta Apple Developer paga, Services ID, domínio verificado e https. |

Em produção: `COOKIE_SECURE=1` e https. O Netlify só hospeda arquivos estáticos; este servidor precisa de um lugar que rode Node (Render, Railway, Fly.io ou um VPS).

Tabelas: `users`, `identities` (Google/Apple), `sessions` (token guardado como hash, 30 dias), `otp` (código SMS como hash, 10 min, 5 tentativas).
