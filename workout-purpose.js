'use strict';

function workoutOrder() {
  const priority = getPurposePlan()?.exercises ?? [];
  return [...priority, ...E.map((_, index) => index).filter(index => !priority.includes(index))];
}

function workoutExercise(index) {
  if (typeof planWorkout === 'function') return E[index];
  const plan = getPurposePlan();
  const [name, muscles, targets, cue] = E[index];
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
  const title = workoutExercise(index)[0];
  const noJump = index === 0 && (getPurposePlan()?.noJumps || title === 'Polichinelo sem salto');
  const item = exerciseById(workoutExercise(index)[4], index);
  if (item) return `<article class="card guide-ex" data-guide-index="${index}" data-category="${guide.type}"><details><summary><span><span class="guide-name">${item.name}</span><br><span class="guide-muscles">${item.mus}</span></span></summary>${exerciseAnimation(item)}<p class="guide-copy"><b>Como fazer:</b> ${item.how}</p><p class="guide-copy"><b>Mais fácil:</b> ${item.easy}</p></details></article>`;
  const hasMatchingDemo = title === BASE[index][0];
  const demonstration = noJump
    ? `<p class="beginner">Dê um passo para a direita e junte os pés. Repita para a esquerda, mantendo sempre um pé no chão.</p>
       <details><summary>Comparar com a versão com salto</summary>${art(index)}</details>`
    : (hasMatchingDemo ? art(index) : '<p class="guide-copy">Esta variação ainda não tem demonstração visual.</p>');
  const cue = noJump || !hasMatchingDemo ? workoutExercise(index)[3] : guide.how;
  return `<article class="card guide-ex" data-guide-index="${index}" data-category="${guide.type}">
    <details><summary><span><span class="guide-name">${title}</span><br><span class="guide-muscles">${guide.mus}</span></span></summary>
      ${demonstration}<p class="guide-copy"><b>Como fazer:</b> ${cue}</p>
      <div class="guide-grid"><div class="guide-box"><h4>Erros comuns</h4><p>${noJump ? 'Acelerar a ponto de perder o equilíbrio ou dar pequenos saltos ao trocar de lado.' : hasMatchingDemo ? guide.bad : 'Não force a amplitude nem sacrifique o controle para completar as repetições.'}</p></div>
        <div class="guide-box"><h4>Dica</h4><p>${noJump ? 'Dê passos curtos e escolha um ritmo confortável.' : hasMatchingDemo ? guide.key : 'Se a versão estiver difícil, selecione um nível mais leve.'}</p></div></div>
      <div class="beginner"><b>Variação iniciante:</b> ${noJump ? 'Comece apenas com os passos. Acrescente os braços quando se sentir confortável.' : hasMatchingDemo ? guide.easy : 'Veja o nível Iniciante para uma alternativa mais simples.'}</div>
    </details></article>`;
}
