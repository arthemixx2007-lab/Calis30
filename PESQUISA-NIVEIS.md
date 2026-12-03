# Níveis de treino do Calis30: base científica

Documento de trabalho da branch `testes`. Explica de onde vêm os números dos níveis Iniciante, Intermediário e Avançado. Itens marcados com **[verificar]** têm referência conhecida, mas a fonte primária ainda não foi conferida.

## Regras comuns aos três níveis

- 3 treinos por semana em dias alternados, com 48 h entre sessões do mesmo grupo muscular (ACSM 2009).
- Ritmo: cerca de 2 s para descer e 1 s para subir.
- Aquecimento de 3 a 5 minutos antes de cada sessão.
- Treinar perto da falha, sem chegar nela. Ir até a falha traz ganho pequeno: efeito de 0,19, intervalo de confiança de 0,00 a 0,37 (Refalo 2023). Por isso cada nível tem uma margem de repetições de sobra.
- Regra para trocar de variante: quando fizer 2 repetições acima da meta na última série, em 2 treinos seguidos. Essa regra vem da prática de treinadores (NSCA), não de ensaio clínico.
- Se sentir dor na articulação, volte para a variante anterior.

## Os níveis no app

| | Iniciante | Intermediário | Avançado |
|---|---|---|---|
| Séries (semanas 1 a 4) | 2, 2, 3, 3 | 3, 3, 3, 4 | 3, 4, 4, 4 |
| Descanso padrão | 60 s | 60 s | 90 s |
| Margem antes da falha | 2–3 repetições | 1–2 repetições | 0–2 repetições |
| Séries por músculo na semana | cerca de 6 a 9 | cerca de 9 a 12 | 12 ou mais |

| Exercício | Iniciante | Intermediário | Avançado |
|---|---|---|---|
| 1 | Polichinelo sem salto | Polichinelo | Burpee |
| 2 | Flexão inclinada | Flexão de braço | Flexão com pés elevados |
| 3 | Agachamento na cadeira | Agachamento livre | Agachamento búlgaro |
| 4 | Abdominal curto | Dead bug | Elevação de pernas deitado |
| 5 | Ponte de glúteos | Ponte com pausa | Ponte unilateral |
| 6 | Elevação em W | Elevação em W com pausa de 2 s | Elevação em W com isometria de 3 s |
| 7 | Prancha com joelhos | Prancha | Prancha com elevação alternada |

As metas de cada semana estão no objeto `LV` do `index.html`.

As variantes de flexão foram escolhidas pela fração do peso do corpo que cada uma coloca nas mãos (Wurm/Ebben):

| Variante | Fração do peso do corpo |
|---|---|
| Mãos elevadas a 61 cm | 0,41 |
| Flexão com joelhos no chão | 0,49 |
| Mãos elevadas a 30 cm | 0,55 |
| Flexão padrão | 0,64 |
| Pés elevados a 61 cm | 0,74 |

## Evidências principais

| Tema | Achado | Fonte |
|---|---|---|
| Dose para quem está começando | 1 a 3 séries de 8 a 12 repetições, 2 a 3 vezes por semana, com 1 a 2 min de descanso. Treinados: 3 a 6 séries | ACSM 2009, doi:10.1249/MSS.0b013e3181915670 |
| Atualização ACSM 2026 | Revisão de 137 revisões. A regularidade conta mais que o método; mais volume favorece o ganho de massa muscular | ACSM 2026 [verificar números e DOI] |
| Mínimo para a população | Força 2 vezes ou mais por semana, mais 150 a 300 min de atividade aeróbia | OMS 2020, Bull et al., doi:10.1136/bjsports-2020-102955 [verificar] |
| Volume | 10 ou mais séries por músculo na semana rendem mais que menos de 5 | Schoenfeld 2017, doi:10.1080/02640414.2016.1210197 [verificar] |
| Frequência | Com o mesmo volume total, 2 e 3 treinos por semana dão resultado parecido | Schoenfeld 2016, doi:10.1007/s40279-016-0543-8 [verificar] |
| Descanso | 60 s ou mais bastam para iniciantes; treinados se beneficiam de 2 min ou mais | Grgic 2017, doi:10.1080/17461391.2017.1340524 [verificar] |
| Carga baixa com muitas repetições | Ganho de massa muscular parecido quando a série termina perto da falha | Schoenfeld 2017, doi:10.1519/JSC.0000000000002200 [verificar] |
| Flexão comparada ao supino | Ganho de força igual, com ativação muscular equivalente | Calatayud 2015, doi:10.1519/JSC.0000000000000589 |
| Flexão com progressão | Em 4 semanas, ganho de 1RM no supino parecido com o de quem treinou supino | Kotarsky 2018, PMID 29466268 |
| Calistenia em geral | Melhora de força, postura e composição corporal em 8 semanas | Thomas 2017, doi:10.23736/S0022-4707.16.06353-6 [verificar] |

## Teste de nivelamento (proposta, ainda não está no app)

Fazer os três testes abaixo. O nível final é o do meio dos três resultados; na dúvida, fica o nível mais baixo.

**Flexões até perder a técnica.** Homens fazem a flexão padrão; mulheres, a flexão com joelhos no chão. Cortes para 20 a 39 anos (normas CSEP/ACSM [verificar a tabela por idade]). Acima de 40 anos, reduzir os cortes em cerca de 30%.

| Nível | Homens | Mulheres |
|---|---|---|
| Iniciante | menos de 17 | menos de 15 |
| Intermediário | 17 a 28 | 15 a 24 |
| Avançado | 29 ou mais | 25 ou mais |

**Sentar e levantar da cadeira em 30 s** (Jones/Rikli 1999, PMID 10380242).

| Nível | Repetições |
|---|---|
| Iniciante | menos de 15 |
| Intermediário | 15 a 22 |
| Avançado | mais de 22 |

Esses cortes para adultos jovens são estimados. As normas publicadas cobrem só 60 a 94 anos.

**Prancha.**

| Nível | Tempo |
|---|---|
| Iniciante | menos de 30 s |
| Intermediário | 30 a 90 s |
| Avançado | mais de 90 s |

Não há norma de população para a prancha; esses cortes são práticos.

## Nutrição

Informação geral, não é orientação médica nem nutricional individual.

- Proteína: cerca de 1,6 g por kg de peso por dia, em 3 ou 4 refeições de 20 a 40 g (Morton 2018, doi:10.1136/bjsports-2017-097608; ISSN 2017, doi:10.1186/s12970-017-0177-8) [verificar].
- Energia: comer o suficiente para o objetivo. Para perder peso, um déficit moderado.
- Água: beber ao longo do dia.
- Creatina: 3 a 5 g por dia é opcional e segura para adultos saudáveis (ISSN 2017, doi:10.1186/s12970-017-0173-z) [verificar]. Quem tem doença renal, está grávida ou é menor de idade deve falar com um médico antes.

## Segurança e recuperação

- Questionário PAR-Q+ antes de começar. Se responder "sim" a qualquer pergunta, procure um médico antes de treinar.
- Interrompa o treino se sentir dor no peito, tontura ou falta de ar fora do normal.
- Durma 7 horas ou mais por noite (Watson 2015, doi:10.5665/sleep.4716) [verificar].

## O que falta conferir

- O DOI da atualização ACSM 2026.
- O ano e o DOI do estudo de Wurm/Ebben.
- A tabela CSEP de flexões por idade.
- Cortes de sentar e levantar e de prancha para adultos jovens.
- As imagens da aba Execuções ainda mostram as variantes antigas.

## Referências conferidas

1. ACSM 2009: https://pubmed.ncbi.nlm.nih.gov/19204579/
2. Atualização ACSM 2026: https://acsm.org/resistance-training-guidelines-update-2026/
3. Refalo 2023: https://link.springer.com/article/10.1007/s40279-022-01784-y
4. Kotarsky 2018: https://pubmed.ncbi.nlm.nih.gov/29466268/
5. Calatayud 2015: https://pubmed.ncbi.nlm.nih.gov/24983847/
6. Wurm/Ebben, cinética de flexões: https://ojs.ub.uni-konstanz.de/cpa/article/view/4457
7. Jones/Rikli 1999: https://pubmed.ncbi.nlm.nih.gov/10380242/
