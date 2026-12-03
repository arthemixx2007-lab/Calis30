# Calis30

Aplicativo web instalável para acompanhar um plano de calistenia de 30 dias. Interface em português brasileiro, feita para celular, sem dependências externas.

## O que inclui

- Treino guiado com séries, contagem de repetições, cronômetro e registro de sessões.
- Guia **Execuções** com sete movimentos: polichinelo, flexão, agachamento, abdominal curto, ponte de glúteos, elevação em W e prancha.
- Demonstrações com manequins cinza em imagens de início e fim, animadas em sequência, além de dicas de técnica, erros comuns, músculos principais e adaptações para iniciantes.
- Aba **Corpo** com cálculo de IMC para adultos de 18 a 99 anos e medidas opcionais de cintura, quadril, bíceps e busto/tórax.
- Histórico, metas, gráficos, exportação CSV, backup e restauração JSON.
- PWA instalável e cache offline. Os dados do treino ficam no armazenamento local do aparelho.

## Publicar no Netlify

Este é um site estático: publique o conteúdo desta pasta, sem comando de build e sem diretório de publicação separado. No Netlify, use **Add new site → Deploy manually** e arraste a pasta descompactada. Para atualização, faça novo deploy da pasta completa.

Para testar localmente, sirva esta pasta por HTTP (por exemplo, `python3 -m http.server 8000`) e abra `http://localhost:8000`. O service worker não funciona em `file://`.

## Animações e licenças

As imagens de exercício vêm do conjunto [Open Exercise Illustrations](https://github.com/hitmanrepo/open-exercise-illustrations), declarado CC0 1.0 Universal. O conjunto identifica 415 exercícios e oferece imagens de início/fim. O Calis30 usa seis pares de imagens e uma imagem estática para prancha; as poses são alternadas por CSS. Uma cópia do texto de licença acompanha o pacote em `LICENSE-CC0-1.0.txt`. A atribuição não é exigida pela CC0, mas é fornecida aqui como crédito. A licença CC0 cobre só essas imagens; o código do app segue a licença MIT.

## Privacidade

O histórico, as séries e as medidas da aba Corpo ficam no `localStorage` do navegador e não são enviados a um servidor. Use **Evolução → Exportar backup** para guardar seus dados antes de limpar o navegador ou trocar de aparelho.

## Licença

Código do Calis30: MIT — veja [LICENSE](LICENSE). Imagens de exercício: CC0 1.0 — veja [LICENSE-CC0-1.0.txt](LICENSE-CC0-1.0.txt).
