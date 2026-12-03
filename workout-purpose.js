'use strict';

function workoutOrder() {
  const priority = getPurposePlan()?.exercises ?? [];
  return [...priority, ...E.map((_, index) => index).filter(index => !priority.includes(index))];
}

function workoutExercise(index) {
  const plan = getPurposePlan();
  const [name, muscles, targets, cue] = E[index];
  if (typeof planWorkout === 'function') return E[index];
  if (index === 0 && plan?.noJumps) {
    return ['Polichinelo sem salto', muscles, targets, 'Dê um passo para o lado enquanto ergue os braços. Junte os pés ao baixar os braços e alterne os lados. Cada abertura conta uma repetição.'];
  }
  return [name, muscles, targets, cue];
}

// A ordem pode mudar, mas as séries guardam o índice original de cada movimento.
function nextOpenSet(afterCurrent = false) {
  const sets = workoutOrder().flatMap(index =>
    Array.from({length: n()}, (_, set) => ({index, set})));
  const current = sets.findIndex(({index, set}) => index === ei && set === si);
  const start = afterCurrent ? current + 1 : 0;
  for (let offset = 0; offset < sets.length; offset++) {
    const candidate = sets[(start + offset) % sets.length];
    if (!state.records[k(candidate.index, candidate.set)]) return candidate;
  }
  return afterCurrent ? sets[current] : sets[sets.length - 1];
}

function workoutPurposeNote() {
  const plan = getPurposePlan();
  if (!plan) return '';
  return `<p class="purpose-training-note"><strong>${plan.label}</strong><br>
    Seu treino começa com ${plan.exercises.map(index => workoutExercise(index)[0]).join(', ')}.</p>`;
}

function startPurposeWorkout() {
  state.picks = {};
  build();
  save();
  firstOpen();
  loadSet();
  msg = '';
  tab = 'work';
  render();
  window.scrollTo(0, 0);
}

function openExerciseGuide(index) {
  tab = 'exec';
  render();
  const detail = document.querySelector(`[data-guide-index="${index}"] details`);
  detail.open = true;
  detail.querySelector('summary').focus({preventScroll: true});
  detail.scrollIntoView({block: 'start'});
}

function exerciseGuideCard(exercise, index) {
  const guide = G[index];
  const noJump = index === 0 && getPurposePlan()?.noJumps;
  const title = noJump ? 'Polichinelo sem salto' : BASE[index][0];
  const demonstration = noJump
    ? `<p class="beginner">Dê um passo para a direita e junte os pés. Repita para a esquerda, mantendo sempre um pé no chão.</p>
       <details><summary>Comparar com a versão com salto</summary>${art(index)}</details>`
    : art(index);
  const cue = noJump ? workoutExercise(0)[3] : guide.how;
  return `<article class="card guide-ex" data-guide-index="${index}" data-category="${guide.type}">
    <details><summary><span><span class="guide-name">${title}</span><br><span class="guide-muscles">${guide.mus}</span></span></summary>
      ${demonstration}<p class="guide-copy"><b>Como fazer:</b> ${cue}</p>
      <div class="guide-grid"><div class="guide-box"><h4>Erros comuns</h4><p>${noJump ? 'Acelerar a ponto de perder o equilíbrio ou dar pequenos saltos ao trocar de lado.' : guide.bad}</p></div>
        <div class="guide-box"><h4>Dica</h4><p>${noJump ? 'Dê passos curtos e escolha um ritmo confortável.' : guide.key}</p></div></div>
      <div class="beginner"><b>Variação iniciante:</b> ${noJump ? 'Comece apenas com os passos. Acrescente os braços quando se sentir confortável.' : guide.easy}</div>
    </details></article>`;
}
