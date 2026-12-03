'use strict';

let bodyPanelName = 'measures';

function bodyView(notice = '') {
  const hasPlan = Boolean(getPurposePlan());
  $('view').innerHTML = `
    <header class="body-intro">
      <h2>Corpo</h2>
      <p>Registre suas medidas e escolha o que quer alcançar com a calistenia.</p>
    </header>
    <nav class="body-switch" aria-label="Seções de Corpo">
      <button type="button" data-panel="measures">Minhas medidas</button>
      <button type="button" data-panel="purpose">Meu propósito</button>
    </nav>
    <div id="bodyPanel" tabindex="-1"></div>`;
  for (const button of document.querySelectorAll('[data-panel]')) {
    if (button.dataset.panel === bodyPanelName) button.setAttribute('aria-current', 'page');
    button.onclick = () => openBodyPanel(button.dataset.panel);
  }
  if (bodyPanelName === 'purpose') {
    purposeView(false, notice);
    return;
  }
  measurementsView(hasPlan);
}

function openBodyPanel(name, notice = '') {
  bodyPanelName = name;
  bodyView(notice);
  $('bodyPanel').focus({preventScroll: true});
  window.scrollTo(0, 0);
}

function analyzeBody(profile) {
  const {heightCm, weightKg, ageYears} = profile;
  if (!safeBodyNumber(heightCm, 80, 250) || !safeBodyNumber(weightKg, 20, 350)) return null;
  const bmi = weightKg / ((heightCm / 100) ** 2);
  const result = {bmi, display: bmi.toLocaleString('pt-BR', {minimumFractionDigits: 1, maximumFractionDigits: 1})};
  if (!safeAge(ageYears)) return {...result, label: 'Informe sua idade', note: 'Use uma idade de 18 a 99 anos para ver a referência.'};
  if (ageYears < 20) return {...result, label: 'IMC sem classificação adulta', note: 'Aos 18 e 19 anos, a interpretação usa curvas por idade e sexo.'};
  if (ageYears >= 60) {
    const below = bmi < 22;
    const label = below ? 'Abaixo da faixa de referência' : bmi <= 27 ? 'Dentro da faixa de referência' : 'Acima da faixa de referência';
    return {...result, below, label, note: 'A partir dos 60 anos, a faixa de referência usada aqui é de 22 a 27 kg/m².'};
  }
  const ranges = [[18.5, 'Abaixo do peso'], [25, 'Faixa de referência'], [30, 'Sobrepeso'], [35, 'Obesidade grau I'], [40, 'Obesidade grau II'], [Infinity, 'Obesidade grau III']];
  const [, label] = ranges.find(([limit]) => bmi < limit);
  return {...result, label, below: bmi < 18.5, note: 'Referência para adultos de 20 a 59 anos.'};
}

function bodyBmiContext(profile, weightGoal) {
  const result = analyzeBody(profile);
  if (!result) return '';
  const range = safeAge(profile.ageYears) ? ' · ' + result.label : '';
  const summary = `IMC registrado: ${result.display} kg/m²${range}.`;
  if (weightGoal && (result.below || (profile.ageYears && profile.ageYears < 20))) {
    return summary + ' Antes de definir uma meta de perda de peso, converse com um profissional de saúde. Você também pode escolher ganhar força ou melhorar o fôlego.';
  }
  return summary;
}

const profileFields = [
  {key: 'ageYears', id: 'bodyAge', label: 'Idade (18–99 anos)', min: 18, max: 99, step: 1, example: '34'},
  {key: 'heightCm', id: 'bodyHeight', label: 'Altura (cm)', min: 80, max: 250, example: '170'},
  {key: 'weightKg', id: 'bodyWeight', label: 'Peso (kg)', min: 20, max: 350, example: '70'}
];

const circumferenceFields = [
  {key: 'waist', id: 'measureWaist', label: 'Cintura', min: 20, max: 250},
  {key: 'hip', id: 'measureHip', label: 'Quadril', min: 20, max: 250},
  {key: 'biceps', id: 'measureBiceps', label: 'Bíceps', min: 5, max: 100},
  {key: 'chest', id: 'measureChest', label: 'Busto / tórax', min: 20, max: 250}
];

function measurementInputs(fields, values) {
  return fields.map(({key, id, label, min, max, step, example}) => `
    <div class="body-field">
      <label for="${id}">${label}</label>
      <input id="${id}" type="number" inputmode="${step === 1 ? 'numeric' : 'decimal'}"
        min="${min}" max="${max}" step="${step ?? 0.1}" value="${values[key] ?? ''}" placeholder="${example ? 'Ex.: ' + example : 'cm'}">
    </div>`).join('');
}

function readMeasurements(fields) {
  return Object.fromEntries(fields.map(({key, id}) => {
    const value = $(id).valueAsNumber;
    return [key, Number.isFinite(value) ? value : null];
  }));
}

function bodyResult() {
  const result = analyzeBody(readMeasurements(profileFields));
  $('bmiResult').innerHTML = result ? `
    <div class="row"><div><strong class="bmi-num">${result.display}</strong> <small>kg/m²</small></div>
    <span class="bmi-label">${result.label}</span></div><p>${result.note}</p>` :
    '<p>Informe altura e peso para calcular o IMC.</p>';
}

function bodyHistory(entries) {
  if (!entries.length) return '<p class="muted">Suas medidas salvas aparecerão aqui.</p>';
  return entries.slice(-8).reverse().map(entry => {
    const rows = [['Idade', entry.ageYears, 'anos'], ['Peso', entry.weightKg, 'kg'], ['Altura', entry.heightCm, 'cm'], ['IMC', entry.bmi, 'kg/m²'],
      ...circumferenceFields.map(field => [field.label, entry.measurements[field.key], 'cm'])];
    const description = rows.filter(([, value]) => Number.isFinite(value)).map(([label, value, unit]) =>
      `${label}: ${value.toLocaleString('pt-BR')} ${unit}`).join(' · ');
    return `<article class="body-entry"><time>${new Date(entry.date).toLocaleString('pt-BR', {dateStyle: 'medium', timeStyle: 'short'})}</time><p>${description}</p></article>`;
  }).join('');
}

function measurementsView(hasPlan) {
  const profile = ensureBodyProfile();
  $('bodyPanel').innerHTML = `
    <form id="bodyForm">
      <section class="card body-card"><h3>Índice de Massa Corporal (IMC)</h3>
        <p class="body-help">O peso e a altura dão o IMC. A idade indica qual referência usar.</p>
        <div class="body-grid">${measurementInputs(profileFields, profile)}</div>
        <div id="bmiResult" class="body-result" aria-live="polite"></div>
        <p class="body-privacy">O IMC é uma medida de triagem. Massa muscular e gordura entram no mesmo cálculo.
          <a href="https://linhasdecuidado.saude.gov.br/portal/obesidade-no-adulto/unidade-de-pronto-atendimento/definicao-obesidade-no-adulto/" target="_blank" rel="noreferrer">Referência do Ministério da Saúde</a>.</p>
      </section>
      <section class="card body-card"><h3>Circunferências</h3>
        <p class="body-help">Opcional. Meça em centímetros, sempre no mesmo ponto do corpo.</p>
        <div class="body-grid">${measurementInputs(circumferenceFields, profile.measurements)}</div>
      </section>
      <p class="body-privacy">Os registros ficam neste aparelho. Você pode fazer um backup na aba Evolução.</p>
      <p id="bodyNotice" role="status"></p>
      <button type="submit" class="primary body-save" id="saveBody">${hasPlan ? 'Salvar e ver sugestões' : 'Salvar e escolher propósito'}</button>
      <button type="button" class="body-quick" id="skipMeasures">${hasPlan ? 'Ver meu propósito' : 'Escolher propósito sem registrar medidas'}</button>
    </form>
    <h3 style="margin-top:24px">Registros recentes</h3><div class="body-history">${bodyHistory(profile.history)}</div>`;
  for (const {id} of profileFields) $(id).oninput = bodyResult;
  bodyResult();
  $('skipMeasures').onclick = () => openBodyPanel('purpose');
  $('bodyForm').onsubmit = event => {
    event.preventDefault();
    const values = readMeasurements(profileFields);
    const measurements = readMeasurements(circumferenceFields);
    if (!values.heightCm && !values.weightKg && !Object.values(measurements).some(Number.isFinite)) {
      $('bodyNotice').textContent = 'Informe pelo menos uma medida para salvar, ou siga direto para o propósito.';
      return;
    }
    Object.assign(profile, values, {measurements});
    const result = analyzeBody(values);
    profile.history.push({...values, measurements, date: new Date().toISOString(), bmi: result ? Math.round(result.bmi * 10) / 10 : null});
    profile.history = profile.history.slice(-50);
    save();
    openBodyPanel('purpose', storageOK ? 'Medidas salvas no aparelho.' : 'Medidas disponíveis nesta sessão. Exporte um backup para guardá-las.');
  };
}
