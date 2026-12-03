# Fontes das imagens do guia

O guia inclui arquivos selecionados de Open Exercise Illustrations, Forge Motion e animações 3D originais do Calis30.

- Repositório de origem: https://github.com/hitmanrepo/open-exercise-illustrations
- Licença declarada pelo autor: CC0 1.0 Universal, domínio público. Cópia no pacote: `LICENSE-CC0-1.0.txt`.
- Licença CC0: https://creativecommons.org/publicdomain/zero/1.0/
- Fonte do projeto declara 415 exercícios, 796 quadros e autorização CC0 para uso e redistribuição, inclusive comercial; crédito é apreciado, mas não obrigatório.
- As imagens foram feitas com modelos de IA, verificadas visualmente pelo autor e não revisadas por treinador ou profissional de saúde. O próprio projeto alerta que pequenos detalhes podem estar incorretos. Por isso, o guia mantém instruções escritas e um aviso de que a imagem é referência visual.

## Arquivos usados

| Exercício no Calis30 | ID na fonte | Quadros usados |
| --- | --- | --- |
| Polichinelo | `jumping-jacks` | `start.webp`, `end.webp` |
| Flexão | `push-up` | `start.webp`, `end.webp` |
| Agachamento | `bodyweight-squat` | `start.webp`, `end.webp` |
| Abdominal curto | `crunches` | `start.webp`, `end.webp` |
| Ponte de glúteos | `glute-bridge` | `start.webp`, `end.webp` |
| Elevação em W | `prone-w-raise` | `start.webp`, `end.webp` |
| Prancha | `plank` | `hold.webp` |

## Atribuição sugerida

Open Exercise Illustrations, CC0 1.0 Universal. https://github.com/hitmanrepo/open-exercise-illustrations


## Manequins 3D: Forge Motion

- Repositório e declaração CC0: https://github.com/Dante3750/forge-motion
- Quadros de origem: branch `media`, pasta `v3`, variante `_m`.
- Adaptações: tons de cinza, ajuste de cadência e quadros intermediários; as isometrias usam um quadro fixo. A ponte com pausa mantém a posição do topo por mais dois segundos.
- As cenas são demonstrações visuais, não uma avaliação de técnica. Variantes que não batem com o catálogo não foram substituídas por movimentos parecidos.

| ID Calis30 | Movimento de origem |
| --- | --- |
| `jack` | `jumping_jack_m` |
| `pushup` | `pushup_m` |
| `squat` | `squat_bw_m` |
| `squatjump` | `jump_squat_m` |
| `inclinepush` | `pushup_incline_m` |
| `kneepush` | `pushup_knee_m` |
| `benchdip` | `bench_dip_m` |
| `wallsit` | `wall_sit_m` |
| `crunch` | `crunch_m` |
| `reversecrunch` | `reverse_crunch_m` |
| `legraise` | `leg_raise_m` |
| `bridge` | `glute_bridge_m` |
| `pausebridge` | `glute_bridge_m` |
| `donkey` | `glute_kickback_m` |
| `singlebridge` | `glute_bridge_single_m` |
| `plank` | `plank_m` |


## Manequim 3D original: Calis30

As demais 49 variações usam quadros renderizados a partir de volumes 3D, com poses próprias para cada ID, sem usar uma animação genérica para exercícios diferentes. O modelo mostra o movimento e o apoio indicado nas instruções. Em isometrias, a preparação é animada e a postura de trabalho se mantém estável. O código-fonte dos renders está em `tools/motion`.
