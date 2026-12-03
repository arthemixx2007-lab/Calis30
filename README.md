# Calistenia 30

![Versão](https://img.shields.io/badge/versão-1.0.0-258453) ![PWA](https://img.shields.io/badge/PWA-mobile--first-258453) ![JavaScript](https://img.shields.io/badge/JavaScript-vanilla-F7DF1E)

Aplicativo web instalável para acompanhar uma rotina de calistenia em casa. Um programa de quatro semanas para iniciantes, com registro de séries, cronômetros e acompanhamento de desempenho — sem equipamentos, cadastro ou backend.

## Funcionalidades

- Treino de corpo inteiro, com sete exercícios e metas progressivas.
- Contadores de repetições, temporizador de descanso e cronômetro de prancha.
- Registro de treinos completos ou parciais e gráfico de evolução por exercício.
- Histórico no armazenamento local do navegador (`localStorage`).
- Exportação de CSV e backup/restauração em JSON.
- Interface responsiva e suporte offline após o primeiro carregamento bem-sucedido via HTTPS.

## Executar localmente

Requisitos: Python 3 para o servidor local e Node.js 22+ para os testes (sem dependências externas).

```sh
python3 -m http.server 8080
```

Abra `http://localhost:8080`. Para testar o service worker, utilize localhost ou HTTPS; abrir o HTML diretamente não habilita todos os recursos PWA.

## Estrutura do projeto

```text
calistenia30/
├── index.html                 # Estrutura do aplicativo
├── assets/
│   ├── app.js                 # Treinos, cronômetros e histórico
│   └── style.css              # Identidade visual e responsividade
├── manifest.webmanifest       # Configuração de instalação PWA
├── sw.js                      # Cache e suporte offline
├── icon-192.png               # Ícone do aplicativo
├── icon-512.png               # Ícone de alta resolução
├── tests/app.test.cjs         # Testes de integridade e funções básicas
├── .github/workflows/ci.yml   # Verificações automatizadas
├── CHANGELOG.md               # Histórico de versões
└── README.md
```

## Testes

```sh
npm test
```

Os testes verificam a sintaxe JavaScript, o manifesto, os arquivos referenciados pelo cache e funções básicas de validação e progressão. O fluxo completo de interação, a instalação e o uso offline em aparelhos reais precisam de testes manuais.

## Publicação

O projeto é estático e não exige etapa de build. Pode ser hospedado por Netlify, Cloudflare Pages ou GitHub Pages, conforme as permissões e o plano da plataforma.

- **Netlify:** importe este repositório, sem comando de build, com diretório de publicação `.`.
- **GitHub Pages:** em Settings → Pages, selecione Deploy from a branch, branch `main`, pasta `/(root)` (requer um repositório/plano compatível).

### Instalação no celular

- **iOS:** abra o endereço HTTPS no Safari, toque em Compartilhar → Adicionar à Tela de Início.
- **Android:** abra o endereço no Chrome e selecione Instalar aplicativo ou Adicionar à tela inicial, quando disponível.

## Privacidade e backup

O código não envia os registros de treino para um servidor. Eles permanecem no navegador, vinculados ao endereço do aplicativo e ao dispositivo. Limpar os dados do navegador, trocar de endereço de hospedagem ou de aparelho pode apagar ou tornar inacessível o histórico. Exporte o backup JSON na aba Evolução e importe-o no novo ambiente. Importar substitui os registros existentes. Não inclua backups pessoais no Git.

## Plano de treino

Três sessões por semana, com descanso entre elas; duas séries por exercício nas semanas 1–2 e três nas semanas 3–4, conforme tolerância. As metas são sugestões, não obrigações. Adapte a dificuldade e interrompa em caso de dor aguda, tontura ou mal-estar.

## Roadmap

- [ ] Testes de interface automatizados em navegadores móveis.
- [ ] Registro de variações de cada exercício.
- [ ] Personalização de metas e rotinas.
- [ ] Melhorias de acessibilidade e feedback sonoro opcional.

## Licença

Não foi definida uma licença de distribuição pública. A titularidade e a escolha de uma licença devem ser confirmadas pelo responsável pelo projeto antes de redistribuição por terceiros.
