'use strict';

// Acervo de exercícios. Cada um ocupa um dos 7 lugares do treino (padrão de movimento),
// assim o histórico antigo continua valendo: o lugar 1 é sempre "empurrar", o 6 é sempre isometria.
// d = dificuldade (1 iniciante, 2 intermediário, 3 avançado).
// Objetivos: f força, r fôlego, w gordura, c abdômen, h hábito. j = tem salto. s = segundos.
const SLOTS = ['Condicionamento', 'Empurrar', 'Pernas', 'Abdômen', 'Glúteos e posterior', 'Costas e postura', 'Isometria do tronco'];

const CATALOG = [
  // 0 · Condicionamento
  ['march', 0, 1, 'Marcha no lugar com braços', 'Cardio · quadril · ombros', 'Eleve os joelhos alternando, braços acompanhando o ritmo.', 'Reduza a altura dos joelhos.', 'rwh'],
  ['stepjack', 0, 1, 'Polichinelo sem salto', 'Cardio · panturrilhas · ombros', 'Passo para o lado enquanto ergue os braços; volte e troque de lado.', 'Faça só os passos, sem os braços.', 'rwh'],
  ['shadowbox', 0, 1, 'Soco no ar alternado', 'Cardio · ombros · core', 'Base firme, joelhos destravados, socos rápidos alternando os braços.', 'Socos mais lentos e curtos.', 'rwh'],
  ['jack', 0, 2, 'Polichinelo', 'Cardio · panturrilhas · ombros', 'Salte abrindo pés e braços; pouse macio.', 'Troque pelo polichinelo sem salto.', 'rwj'],
  ['highknees', 0, 2, 'Corrida parada com joelho alto', 'Cardio · flexores do quadril', 'Corra no lugar levando os joelhos à altura do quadril.', 'Marcha rápida sem saltar.', 'rwj'],
  ['climber', 0, 2, 'Escalador', 'Cardio · core · ombros', 'Em prancha alta, leve os joelhos ao peito alternando, quadril estável.', 'Mãos num sofá firme e ritmo lento.', 'rwc'],
  ['skater', 0, 2, 'Patinador', 'Cardio · glúteo médio · equilíbrio', 'Salte de lado para uma perna, a outra cruza atrás; alterne.', 'Passo lateral em vez de salto.', 'rwj'],
  ['burpee', 0, 3, 'Burpee', 'Corpo todo · cardio', 'Agache, mãos no chão, pés para trás, volte e salte.', 'Sem flexão e sem salto final.', 'rwfj'],
  ['squatjump', 0, 3, 'Agachamento com salto', 'Pernas · potência · cardio', 'Agache e salte; pouse macio já descendo para o próximo.', 'Agachamento rápido, ficando na ponta dos pés.', 'rwfj'],
  ['climberx', 0, 3, 'Escalador cruzado', 'Cardio · oblíquos · ombros', 'Em prancha alta, leve cada joelho ao cotovelo oposto em ritmo rápido.', 'Escalador comum, mais lento.', 'rwc'],
  ['burpeenj', 0, 3, 'Burpee sem salto', 'Corpo todo · cardio', 'Agache, mãos no chão, pés para trás e de volta, levante sem saltar.', 'Mãos num degrau.', 'rwf'],

  // 1 · Empurrar
  ['wallpush', 1, 1, 'Flexão na parede', 'Peitoral · tríceps · ombros', 'Mãos na parede na linha dos ombros, corpo reto, aproxime o peito.', 'Fique mais perto da parede.', 'fh'],
  ['inclinepush', 1, 1, 'Flexão inclinada', 'Peitoral · tríceps · ombros', 'Mãos numa mesa ou sofá firme; desça o peito até a borda.', 'Apoio mais alto.', 'fhw'],
  ['kneepush', 1, 1, 'Flexão com joelhos', 'Peitoral · tríceps · core', 'Joelhos no chão, linha reta dos joelhos à cabeça.', 'Volte à flexão inclinada.', 'fh'],
  ['pushup', 1, 2, 'Flexão de braço', 'Peitoral · tríceps · ombros', 'Corpo alinhado, cotovelos a uns 45°, peito perto do chão.', 'Joelhos no chão.', 'fw'],
  ['diamond', 1, 2, 'Flexão diamante', 'Tríceps · peitoral', 'Mãos juntas formando um losango sob o peito.', 'Mãos um pouco mais afastadas.', 'f'],
  ['benchdip', 1, 2, 'Mergulho no banco', 'Tríceps · ombros', 'Mãos na borda de uma cadeira firme, desça dobrando os cotovelos para trás.', 'Joelhos dobrados e pés perto.', 'f'],
  ['declinepush', 1, 3, 'Flexão com pés elevados', 'Peitoral superior · ombros', 'Pés num degrau ou sofá, corpo reto.', 'Flexão comum.', 'f'],
  ['pike', 1, 3, 'Flexão pike', 'Ombros · tríceps', 'Quadril alto em V invertido, desça a cabeça entre as mãos.', 'Menos quadril, mais perto da flexão comum.', 'f'],
  ['archer', 1, 3, 'Flexão arqueiro', 'Peitoral · tríceps (um lado por vez)', 'Mãos bem abertas, desça sobre um braço com o outro esticado.', 'Flexão com mãos afastadas.', 'f'],

  // 2 · Pernas
  ['chairsquat', 2, 1, 'Agachamento na cadeira', 'Quadríceps · glúteos', 'Sente de leve na cadeira e suba sem impulso.', 'Use as mãos nas coxas.', 'fhw'],
  ['stepup', 2, 1, 'Subida no degrau', 'Quadríceps · glúteos', 'Suba num degrau firme com um pé, estique a perna e desça devagar.', 'Degrau mais baixo e apoio na parede.', 'fhr'],
  ['wallsit', 2, 1, 'Cadeira na parede', 'Quadríceps', 'Costas na parede, joelhos a uns 90° ou menos.', 'Fique mais alto na parede.', 'fhrs'],
  ['squat', 2, 2, 'Agachamento livre', 'Quadríceps · glúteos', 'Quadril para trás, calcanhares no chão, amplitude completa.', 'Agachamento na cadeira.', 'fwr'],
  ['revlunge', 2, 2, 'Afundo para trás', 'Quadríceps · glúteos · equilíbrio', 'Passo para trás, desça o joelho perto do chão, volte. Meta por perna.', 'Apoie uma mão na parede.', 'fw'],
  ['sumo', 2, 2, 'Agachamento sumô', 'Adutores · glúteos', 'Pés bem afastados e pontas para fora, desça com o tronco ereto.', 'Amplitude menor.', 'fwh'],
  ['bulgarian', 2, 3, 'Agachamento búlgaro', 'Quadríceps · glúteos', 'Pé de trás no sofá, desça o joelho de trás perto do chão. Meta por perna.', 'Afundo para trás.', 'f'],
  ['cossack', 2, 3, 'Agachamento cossaco', 'Adutores · quadríceps · mobilidade', 'Pés bem afastados, desça sobre uma perna com a outra esticada.', 'Desça só até onde tiver controle.', 'f'],
  ['pistolbox', 2, 3, 'Agachamento unilateral na cadeira', 'Quadríceps · glúteos', 'Numa perna, sente na cadeira e levante sem a outra perna tocar. Meta por perna.', 'Cadeira mais alta.', 'f'],

  // 3 · Abdômen
  ['crunch', 3, 1, 'Abdominal curto', 'Reto abdominal', 'Eleve só as escápulas, sem puxar o pescoço.', 'Movimento menor.', 'ch'],
  ['heeltap', 3, 1, 'Toque no calcanhar', 'Oblíquos', 'Deitado com joelhos dobrados, alterne tocando cada calcanhar.', 'Amplitude menor.', 'ch'],
  ['marchbridge', 3, 1, 'Marcha deitado', 'Abdômen profundo', 'Lombar no chão, tire um pé de cada vez do chão devagar.', 'Movimento menor.', 'ch'],
  ['deadbug', 3, 2, 'Dead bug', 'Abdômen profundo', 'Lombar colada no chão, estenda braço e perna opostos devagar.', 'Só as pernas.', 'cr'],
  ['bicycle', 3, 2, 'Abdominal bicicleta', 'Oblíquos · reto abdominal', 'Cotovelo em direção ao joelho oposto, devagar e controlado.', 'Pés no chão, só gire o tronco.', 'cw'],
  ['reversecrunch', 3, 2, 'Abdominal invertido', 'Parte baixa do abdômen', 'Joelhos dobrados, leve-os ao peito tirando o quadril do chão.', 'Sem tirar o quadril.', 'c'],
  ['legraise', 3, 3, 'Elevação de pernas deitado', 'Abdômen · flexores do quadril', 'Lombar no chão, suba as pernas estendidas e desça em 3 s.', 'Joelhos dobrados.', 'cf'],
  ['vup', 3, 3, 'Canivete', 'Reto abdominal', 'Suba tronco e pernas juntos, mãos em direção aos pés.', 'Canivete alternado, uma perna por vez.', 'c'],
  ['hollowrock', 3, 3, 'Balanço em canoa', 'Abdômen todo', 'Posição de canoa, balance sem perder a forma.', 'Joelhos dobrados.', 'cf'],

  // 4 · Glúteos e posterior
  ['bridge', 4, 1, 'Ponte de glúteos', 'Glúteos · posteriores', 'Suba até alinhar quadril e tronco, sem arquear a lombar.', 'Suba poucos centímetros.', 'hcw'],
  ['birddog', 4, 1, 'Perdigueiro', 'Glúteos · lombar · equilíbrio', 'De quatro apoios, estenda braço e perna opostos. Conte cada lado.', 'Só a perna.', 'hc'],
  ['donkey', 4, 1, 'Coice de glúteo', 'Glúteo máximo', 'De quatro apoios, empurre um pé para o teto com o joelho dobrado.', 'Amplitude menor.', 'hw'],
  ['pausebridge', 4, 2, 'Ponte com pausa', 'Glúteos · posteriores', 'Segure 2 s no topo contraindo os glúteos.', 'Ponte comum.', 'fc'],
  ['goodmorning', 4, 2, 'Bom dia sem carga', 'Posteriores · lombar', 'Mãos na cabeça, incline o tronco levando o quadril para trás, coluna reta.', 'Amplitude menor.', 'f'],
  ['frogpump', 4, 2, 'Ponte com pés juntos', 'Glúteos', 'Solas dos pés juntas, joelhos abertos, suba o quadril.', 'Ponte comum.', 'w'],
  ['singlebridge', 4, 3, 'Ponte unilateral', 'Glúteos · posteriores', 'Uma perna no ar, suba com a outra. Meta por perna.', 'Ponte com pausa.', 'fc'],
  ['hipthrust', 4, 3, 'Elevação de quadril no sofá', 'Glúteos', 'Costas na borda do sofá, suba o quadril até alinhar com o tronco.', 'Ponte no chão.', 'f'],
  ['nordic', 4, 3, 'Nórdico assistido', 'Posteriores da coxa', 'Joelhos no chão, pés presos sob o sofá, desça o tronco devagar e use as mãos para voltar.', 'Desça só até onde controla.', 'f'],

  // 5 · Costas e postura
  ['wraise', 5, 1, 'Elevação em W', 'Trapézio médio · romboides', 'De bruços, braços em W, eleve mãos e cotovelos poucos centímetros.', 'Faça sentado, puxando os cotovelos para trás.', 'fh'],
  ['wallangel', 5, 1, 'Anjo na parede', 'Ombros · postura', 'Costas na parede, deslize os braços para cima e para baixo sem descolar.', 'Amplitude menor.', 'h'],
  ['yraise', 5, 1, 'Elevação em Y', 'Trapézio inferior · ombros', 'De bruços, braços em Y, eleve os polegares para o teto.', 'Movimento menor.', 'h'],
  ['pausew', 5, 2, 'Elevação em W com pausa', 'Trapézio médio · romboides', 'Segure 2 s no alto aproximando as escápulas.', 'Sem a pausa.', 'f'],
  ['superman', 5, 2, 'Super-homem', 'Lombar · glúteos · costas', 'De bruços, eleve braços e pernas juntos e segure 1 s.', 'Só braços ou só pernas.', 'fc'],
  ['tablerow', 5, 2, 'Remada sob a mesa', 'Dorsais · bíceps', 'Deitado sob uma mesa firme, segure a borda e puxe o peito até ela.', 'Joelhos dobrados.', 'f'],
  ['isow', 5, 3, 'Elevação em W com isometria', 'Trapézio médio · romboides', 'Segure 3 s no alto em cada repetição.', 'Pausa de 2 s.', 'f'],
  ['swimmer', 5, 3, 'Nado no solo', 'Costas · ombros · lombar', 'De bruços, braços e pernas elevados, alterne como num nado.', 'Super-homem.', 'fc'],
  ['tablerowstraight', 5, 3, 'Remada sob a mesa com pernas estendidas', 'Dorsais · bíceps · core', 'Corpo reto dos calcanhares à cabeça, puxe o peito à borda.', 'Joelhos dobrados.', 'f'],

  // 6 · Isometria do tronco (segundos)
  ['kneeplank', 6, 1, 'Prancha com joelhos', 'Abdômen · ombros', 'Antebraços e joelhos no chão, linha reta dos joelhos à cabeça.', 'Menos tempo.', 'chs'],
  ['sideplankknee', 6, 1, 'Prancha lateral com joelhos', 'Oblíquos', 'Apoie antebraço e joelho, quadril alto. Meta por lado.', 'Menos tempo.', 'chs'],
  ['inclineplank', 6, 1, 'Prancha com mãos no sofá', 'Abdômen · ombros', 'Mãos num apoio firme, corpo reto.', 'Apoio mais alto.', 'hs'],
  ['plank', 6, 2, 'Prancha', 'Abdômen · ombros', 'Antebraços no chão, tronco alinhado, respiração normal.', 'Joelhos no chão.', 'crs'],
  ['sideplank', 6, 2, 'Prancha lateral', 'Oblíquos · glúteo médio', 'Antebraço e lateral do pé, quadril alto. Meta por lado.', 'Joelho de baixo no chão.', 'cs'],
  ['hollowhold', 6, 2, 'Canoa', 'Abdômen todo', 'Lombar no chão, ombros e pernas elevados, segure.', 'Joelhos dobrados.', 'cfs'],
  ['plankalt', 6, 3, 'Prancha com elevação alternada', 'Abdômen · ombros · glúteos', 'Tire um braço ou uma perna do chão alternando, sem girar o quadril.', 'Prancha comum.', 'cfs'],
  ['rkcplank', 6, 3, 'Prancha com contração total', 'Abdômen · glúteos', 'Contraia glúteos e abdômen e puxe os cotovelos em direção aos pés.', 'Prancha comum.', 'cfs'],
  ['sideplankreach', 6, 3, 'Prancha lateral com perna elevada', 'Oblíquos · glúteo médio', 'Na prancha lateral, eleve a perna de cima. Meta por lado.', 'Prancha lateral.', 'cs']
].map(([id, slot, d, name, mus, how, easy, tags]) => ({id, slot, d, name, mus, how, easy, tags}));

const BY_ID = Object.assign(Object.create(null),Object.fromEntries(CATALOG.map(x => [x.id, x])));
const PURPOSE_TAG = {strength: 'f', stamina: 'r', weight: 'w', core: 'c', routine: 'h'};

// Ajuste do treino pelo objetivo: repetições, descanso e lugares que recebem uma série a mais.
const PURPOSE_RULES = {
  strength: {reps: .85, rest: 30, note: 'Menos repetições com variações mais difíceis e descanso maior.'},
  stamina: {reps: 1.2, rest: -15, note: 'Mais repetições e descanso menor para trabalhar o fôlego.'},
  weight: {reps: 1.15, rest: -15, note: 'Ritmo contínuo, descanso curto e exercícios para o corpo todo.'},
  core: {reps: 1, rest: 0, note: 'Mais trabalho de tronco: abdômen, ponte e isometria.'},
  routine: {reps: .9, rest: 0, note: 'Movimentos simples de encaixar no dia, sem equipamento.'}
};

function purposeKeys() {
  const plan = typeof getPurposePlan === 'function' ? getPurposePlan() : null;
  return plan ? plan.keys : [];
}

// Pontua cada variação do lugar: nível certo pesa mais, objetivo escolhido soma.
function candidates(slot, level, keys, noJumps) {
  const d = {ini: 1, int: 2, ava: 3}[level];
  return CATALOG.filter(x => x.slot === slot && !(noJumps && x.tags.includes('j')) && Math.abs(x.d - d) <= 1)
    .map(x => ({x, score: (x.d === d ? 10 : x.d < d ? 3 : 1) + keys.filter(k => x.tags.includes(PURPOSE_TAG[k])).length * 4}))
    .sort((a, b) => b.score - a.score)
    .map(a => a.x);
}

function slotChoices(slot) {
  const plan = typeof getPurposePlan === 'function' ? getPurposePlan() : null;
  const list = candidates(slot, state.level, purposeKeys(), plan?.noJumps);
  const top = list[0] ? list.filter(x => x.d === list[0].d) : [];
  return top.length ? top : list;
}

// Monta os 7 exercícios do dia. Sem escolha manual, troca de variação a cada 3 treinos.
function planWorkout() {
  const L = LV[state.level], keys = purposeKeys(), picks = state.picks || {};
  const reps = keys.length ? keys.reduce((a, k) => a * PURPOSE_RULES[k].reps, 1) ** (1 / keys.length) : 1;
  return SLOTS.map((_, slot) => {
    const options = slotChoices(slot);
    const turn = Math.floor(state.history.length / 3);
    const ex = BY_ID[picks[slot]] && options.some(o => o.id === picks[slot]) ? BY_ID[picks[slot]] : options[turn % options.length];
    const targets = L.ex[slot][1].map(v => Math.max(slot === 6 ? 10 : 4, Math.round(v * reps)));
    return [ex.name, ex.mus, targets, ex.how, ex.id];
  });
}

function purposeRest() {
  const keys = purposeKeys();
  if (!keys.length) return 0;
  return Math.round(keys.reduce((a, k) => a + PURPOSE_RULES[k].rest, 0) / keys.length);
}

function purposeNotes() {
  return purposeKeys().map(k => PURPOSE_RULES[k].note).join(' ');
}

// Troca a variação de um lugar enquanto ele ainda não tem série registrada.
function swapExercise(slot) {
  const options = slotChoices(slot);
  if (options.length < 2 || hasActiveWorkout()) return;
  const cur = E[slot][4], next = options[(options.findIndex(o => o.id === cur) + 1) % options.length];
  state.picks = {...(state.picks || {}), [slot]: next.id};
  build();
  save();
}

function exerciseById(id, slot) {
  const item=typeof id==='string'?BY_ID[id]:null;
  return item && item.slot===slot ? item : null;
}
function recordedExercise(session, slot) {
  return exerciseById(session?.ex?.[slot],slot);
}
function recordedExerciseLabel(session, slot) {
  return recordedExercise(session,slot)?.name || SLOTS[slot]+' (variação não registrada)';
}
function comparableSessions(sessions,slot,id) {
  return exerciseById(id,slot) ? sessions.filter(h=>recordedExercise(h,slot)?.id===id) : [];
}
function recordedVariants(sessions,slot) {
  return [...new Set(sessions.map(h=>recordedExercise(h,slot)?.id).filter(Boolean))].map(id=>BY_ID[id]);
}
function hasActiveWorkout() { return Object.values(state.records).some(v=>v>0); }
function currentWorkoutPlan() {
  if (!hasActiveWorkout()) return planWorkout();
  const L=LV[state.level], old=state.activePlan;
  const preference=getPurposePlan();
  return BASE.map((base,slot)=>{
    const saved=Array.isArray(old)?old[slot]:null, item=exerciseById(saved?.id,slot);
    const original=L.ex[slot];
    const targets=Array.isArray(saved?.targets)&&saved.targets.length===4&&saved.targets.every(n=>Number.isInteger(n)&&n>0&&n<=999)?saved.targets:original[1];
    if(item)return [item.name,item.mus,targets,item.how,item.id];
    const noJump=slot===0&&(typeof saved?.noJump==='boolean'?saved.noJump:preference?.noJumps||original[0]==='Polichinelo sem salto');
    return noJump?['Polichinelo sem salto',base[1],targets,'Dê um passo para o lado enquanto ergue os braços.',null,true]:
      [original[0],base[1],targets,original[2],null,false];
  });
}
function updateWorkoutSnapshot() {
  if(hasActiveWorkout())state.activePlan=E.map(e=>({id:e[4]||null,targets:e[2],noJump:e[5]===true}));
  else delete state.activePlan;
}
