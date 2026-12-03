'use strict';

const trainingPurposes = new Map([
  ['strength', {
    label: 'Ganhar força e definição',
    introduction: 'Pratique três movimentos de força que envolvem pernas, peito e costas.',
    movements: [
      [2, 'O agachamento trabalha as coxas e os glúteos. Use uma cadeira como apoio se estiver começando.'],
      [1, 'A flexão trabalha peito e tríceps. Apoie as mãos na parede para experimentar uma versão mais leve.'],
      [5, 'A elevação em W trabalha a parte superior das costas. Faça um movimento curto e controlado.']
    ]
  }],
  ['stamina', {
    label: 'Melhorar o fôlego',
    introduction: 'Comece com um movimento ritmado e pratique a resistência das pernas e do tronco.',
    movements: [
      [0, 'Coordenar braços e pernas em ritmo contínuo ajuda a trabalhar o fôlego. Escolha um ritmo confortável.'],
      [2, 'Sentar e levantar exige repetição do esforço das pernas. Mantenha os calcanhares apoiados.'],
      [6, 'A prancha trabalha a resistência do tronco. Mantenha uma respiração regular durante a posição.']
    ]
  }],
  ['weight', {
    label: 'Reduzir gordura corporal',
    introduction: 'Combine movimento aeróbico com exercícios de força para o corpo todo. A redução de gordura acontece no corpo como um todo.',
    movements: [
      [0, 'O polichinelo acrescenta movimento aeróbico à sessão. Comece em um ritmo que consiga sustentar.'],
      [2, 'O agachamento fortalece coxas e glúteos. Ajuste a profundidade para fazer o movimento com controle.'],
      [1, 'A flexão acrescenta trabalho de força para a parte superior do corpo. Comece com as mãos na parede se preferir.']
    ]
  }],
  ['core', {
    label: 'Fortalecer o abdômen',
    introduction: 'Pratique a contração abdominal e o controle do tronco em três posições.',
    movements: [
      [3, 'O abdominal curto trabalha a contração do abdômen. Eleve pouco os ombros e solte o ar ao subir.'],
      [6, 'Na prancha, o abdômen ajuda a manter o tronco alinhado. Apoie os joelhos se preferir.'],
      [4, 'A ponte trabalha os glúteos enquanto você controla a posição da bacia. Suba sem arquear as costas.']
    ]
  }],
  ['routine', {
    label: 'Criar o hábito de treinar',
    introduction: 'Experimente movimentos simples de repetir em casa. Comece por um que caiba na sua rotina.',
    movements: [
      [2, 'Dá para praticar o agachamento com uma cadeira firme, sentando e levantando devagar.'],
      [1, 'A flexão na parede é uma maneira simples de incluir braços e peito na rotina.'],
      [4, 'A ponte de glúteos se faz deitado, com os pés apoiados. Comece elevando o quadril poucos centímetros.']
    ]
  }]
]);

function getPurposePlan() {
  const selection = state.trainingPurpose;
  if (!selection) return null;
  // Older backups store a single key. Read it as one selected objective.
  const savedKeys = Array.isArray(selection.keys) ? selection.keys : [selection.key];
  const keys = [...new Set(savedKeys)].filter(key => trainingPurposes.has(key));
  if (!keys.length) return null;
  const purposes = keys.map(key => trainingPurposes.get(key));
  const movements = new Map();
  for (const purpose of purposes) {
    for (const [index, reason] of purpose.movements) {
      if (!movements.has(index)) movements.set(index, reason);
    }
  }
  const introduction = purposes.length === 1 ? purposes[0].introduction :
    'Estes movimentos combinam os objetivos que você escolheu.' +
    (keys.includes('weight') ? ' A redução de gordura acontece no corpo como um todo.' : '');
  return {
    keys,
    label: purposes.map(purpose => purpose.label).join(' · '),
    introduction,
    movements: [...movements],
    exercises: [...movements.keys()],
    noJumps: selection.noJumps === true
  };
}

function purposeExerciseName(index, plan) {
  return index === 0 && plan.noJumps ? 'Polichinelo sem salto' : E[index][0];
}

function purposeView(edit = false, notice = '') {
  const panel = $('bodyPanel');
  const plan = getPurposePlan();
  if (edit || !plan) {
    panel.innerHTML = `
      <p class="purpose-notice" role="status"></p>
      <form class="card purpose-form" id="purposeForm">
        <fieldset class="purpose-options" aria-describedby="purposeHint">
          <legend>O que você quer conquistar com a calistenia?</legend>
          <p id="purposeHint" class="body-help">Marque um ou mais objetivos.</p>
          ${Array.from(trainingPurposes, ([key, purpose]) => `
            <label class="purpose-option">
              <input type="checkbox" name="purpose" value="${key}" ${plan?.keys.includes(key) ? 'checked' : ''}>
              <span>${purpose.label}</span>
            </label>`).join('')}
        </fieldset>
        <label class="purpose-preference">
          <input type="checkbox" name="noJumps" ${plan?.noJumps ? 'checked' : ''}>
          <span>Prefiro movimentos sem salto</span>
        </label>
        <div class="purpose-actions">
          <button type="submit" class="primary">Salvar e ver sugestões</button>
          ${plan ? '<button type="button" id="cancelPurpose">Cancelar</button>' : ''}
        </div>
      </form>`;

    panel.querySelector('.purpose-notice').textContent = notice;
    const form = $('purposeForm');
    const firstChoice = form.querySelector('input[name="purpose"]');
    form.onchange = () => firstChoice.setCustomValidity('');
    form.onsubmit = event => {
      event.preventDefault();
      const keys = Array.from(form.querySelectorAll('input[name="purpose"]:checked'), input => input.value);
      if (!keys.length) {
        firstChoice.setCustomValidity('Marque pelo menos um objetivo.');
        firstChoice.reportValidity();
        return;
      }
      state.trainingPurpose = {keys, noJumps: form.elements.namedItem('noJumps').checked};
      state.picks = {};
      build();
      firstOpen();
      loadSet();
      msg = '';
      save();
      openBodyPanel('purpose', storageOK ? 'Objetivos salvos no aparelho.' : 'Objetivos disponíveis nesta sessão. Exporte um backup para guardá-los.');
    };
    if (plan) {
      $('cancelPurpose').onclick = () => openBodyPanel('purpose');
      form.querySelector('input:checked')?.focus();
    }
    return;
  }

  const context = bodyBmiContext(ensureBodyProfile(), plan.keys.includes('weight'));
  panel.innerHTML = `
    <p class="purpose-notice" role="status"></p>
    <section class="card purpose-plan" aria-labelledby="purposeTitle">
      <small>Seus objetivos</small>
      <h3 id="purposeTitle">${plan.label}</h3>
      <p>${plan.introduction}</p>
      ${plan.noJumps ? '<p class="purpose-context">Preferência salva · sem saltos</p>' : ''}
      <ol class="purpose-recommendations" aria-label="Exercícios sugeridos">
        ${plan.movements.map(([index, reason]) => {
          const name = purposeExerciseName(index, plan);
          return `<li class="purpose-exercise">
            <h4>${name}</h4>
            <p class="purpose-reason">${index === 0 && plan.noJumps ? 'Alterne passos para os lados enquanto eleva os braços, mantendo sempre um pé no chão. Esse movimento trabalha o fôlego.' : reason}</p>
            <button type="button" data-purpose-guide="${index}" aria-label="Ver execução de ${name}">Ver execução</button>
          </li>`;
        }).join('')}
      </ol>
      ${context ? '<p class="purpose-context" id="purposeBodyContext"></p>' : ''}
      <div class="purpose-actions">
        <button type="button" class="primary" id="startPurpose">Ir para o treino</button>
        <button type="button" id="editPurpose">Alterar objetivos</button>
      </div>
    </section>`;
  panel.querySelector('.purpose-notice').textContent = notice;
  if (context) $('purposeBodyContext').textContent = context;
  panel.querySelectorAll('[data-purpose-guide]').forEach(button => {
    button.onclick = () => openExerciseGuide(Number(button.dataset.purposeGuide));
  });
  $('startPurpose').onclick = () => startPurposeWorkout();
  $('editPurpose').onclick = () => purposeView(true);
}
