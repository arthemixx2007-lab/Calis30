# Calis30

Aplicativo web instalável para acompanhar um plano de calistenia de 30 dias. Interface em português brasileiro, feita para celular, sem dependências externas.

## O que inclui

- Treino guiado com séries, contagem de repetições, cronômetro e registro de sessões.
- Guia **Execuções** com sete movimentos: polichinelo, flexão, agachamento, abdominal curto, ponte de glúteos, elevação em W e prancha.
- Demonstrações com manequins cinza em imagens de início e fim, animadas em sequência, além de dicas de técnica, erros comuns, músculos principais e adaptações para iniciantes.
- Aba **Corpo** com cálculo do IMC e interpretação por idade (18–99 anos), além de medidas opcionais de cintura, quadril, bíceps e busto/tórax, com registros locais.
- O aplicativo abre em **Corpo**. Ao salvar as medidas, a pessoa pode escolher um ou mais objetivos, ou ir direto à escolha sem se medir. As escolhas combinam os movimentos sugeridos, sem duplicar exercícios e permite abrir o guia ou começar a sessão. A preferência por movimento sem salto adapta o polichinelo.
- Os objetivos escolhidos orientam a ordem dos sete exercícios. Séries e histórico continuam vinculados ao movimento original. O IMC fornece contexto, e o usuário pode mudar seu objetivo a qualquer momento em **Corpo → Meu propósito**.
- Temas personalizáveis, perfil local com recordes e criação de imagens de treino ou evolução para Stories e feed.
- Níveis Iniciante, Intermediário e Avançado com variações e metas distintas. Veja [as notas de pesquisa](PESQUISA-NIVEIS.md), que distinguem as referências já conferidas das pendentes.
- Catálogo de 65 variações com demonstrações em 3D disponíveis offline. As duas posturas fixas mostram a isometria; as outras demonstrações são animadas. A opção de acessibilidade do aparelho para reduzir movimento mostra um quadro estático. A evolução compara uma variação por vez; registros antigos sem variação ficam no histórico.
- XP do treino calculado no aparelho, sem exigir conta. Idiomas: português, inglês, espanhol, japonês e chinês.
- Histórico, metas, gráficos, exportação CSV, backup e restauração JSON.
- PWA instalável e cache offline. Os dados do treino ficam no armazenamento local do aparelho.

## Conta opcional (piloto)

O login por código no e-mail e a sincronização de treinos estão isolados em teste. Veja [a configuração e os testes do piloto](supabase/README.md).

## Publicar no Netlify

Este é um site estático: publique o conteúdo desta pasta, sem comando de build e sem diretório de publicação separado. No Netlify, use **Add new site → Deploy manually** e arraste a pasta descompactada. Para atualização, faça novo deploy da pasta completa.

Para testar localmente, sirva esta pasta por HTTP (por exemplo, `python3 -m http.server 8000`) e abra `http://localhost:8000`. O service worker não funciona em `file://`.

## Animações e licenças

As ilustrações anteriores do guia padrão vêm do conjunto [Open Exercise Illustrations](https://github.com/hitmanrepo/open-exercise-illustrations), declarado CC0 1.0 Universal. O conjunto identifica 415 exercícios e oferece imagens de início/fim. O Calis30 usa seis pares de imagens e uma imagem estática para prancha; as poses são alternadas por CSS. Uma cópia do texto de licença acompanha o pacote em `LICENSE-CC0-1.0.txt`. A atribuição não é exigida pela CC0, mas é fornecida aqui como crédito. O README e o código deste app são licenciados separadamente sob MIT; a licença MIT não se aplica às imagens.

## Privacidade

O nome, a bio e a foto do perfil ficam no navegador. As imagens de posts são geradas no aparelho e só são compartilhadas quando a pessoa usa o botão de compartilhar.

O histórico, as preferências de treino, o IMC e as medidas ficam no `localStorage` do navegador e não são enviados a um servidor. O backup JSON da aba Evolução inclui esses dados; use-o antes de limpar o navegador ou trocar de aparelho.

## Licença

Código do Calis30: MIT — veja [LICENSE](LICENSE). Imagens de exercício: CC0 1.0 — veja [LICENSE-CC0-1.0.txt](LICENSE-CC0-1.0.txt).
