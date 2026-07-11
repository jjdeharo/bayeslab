(function () {
  'use strict';

  const E = window.BayesEngine;
  const V = window.BayesVariants;
  const B = window.BayesBank;
  const I18N = window.I18N;

  const { PREREQUISITES, CATEGORIES, ERROR_FACTORS, PREREQ_TEMPLATES, BAYES_TEMPLATES, instantiate } = B;

  const PREREQ_MIN = 6;
  const PREREQ_MAX = PREREQ_TEMPLATES.length;      // 12: sin repetición en diagnóstico
  const DIAG_MIN = 8;
  const DIAG_MAX = Math.min(14, BAYES_TEMPLATES.length);
  const PRACTICE_MIN_PER_CATEGORY = 2;
  const MEMORY = 20;
  const RECENT_VARIANTS = 30;
  const CATEGORY_LAMBDA = E.lambdaFor(MEMORY, CATEGORIES.length);
  const FACTOR_LAMBDA = E.lambdaFor(MEMORY, ERROR_FACTORS.length);
  const GLOBAL_LAMBDA = E.lambdaFor(MEMORY, 1);

  let state = null;
  let currentQuestion = null;
  let feedbackOpen = false;
  let lastWeakestCategory = null;
  let activeScreen = 'welcome-screen';
  let random = E.seededRandom(Date.now());

  const byId = (id) => document.getElementById(id);
  const L = () => I18N.current();
  const ui = () => L().ui;

  const STORAGE_KEY = 'bayeslab-v1';

  // ------------------------------------------------------------------ helpers
  function renderMath(element) {
    if (!element || typeof window.renderMathInElement !== 'function') return;
    window.renderMathInElement(element, {
      delimiters: [
        { left: '\\(', right: '\\)', display: false },
        { left: '\\[', right: '\\]', display: true },
      ],
      throwOnError: false,
    });
  }

  function loadStore() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (error) { return {}; }
  }

  function saveStore(mutate) {
    const store = loadStore();
    mutate(store);
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch (error) { /* sin storage */ }
  }

  function snapshotState() { return JSON.parse(JSON.stringify(state)); }

  function formatDate(iso) {
    try { return new Date(iso).toLocaleDateString(L().dateLocale || 'es-ES', { day: 'numeric', month: 'long' }); }
    catch (error) { return ''; }
  }

  function levelName(index) { return L().levels[E.LEVELS[index].id]; }
  function catMeta(id) { return L().categories[id]; }
  function factorMeta(id) { return L().factors[id]; }
  function prereqMeta(id) { return L().prereqs[id]; }

  // ------------------------------------------------------------------ estado
  function freshLevel() { return E.UNIFORM_LEVEL_PRIOR.slice(); }
  function freshError() { return E.ERROR_PRIOR.slice(); }

  function newState(mode) {
    const base = {
      mode,
      focusCategories: [],
      history: [],
      usage: {},
      recent: [],
      seenVariants: [],
      answered: 0,
      correct: 0,
      lastPauseAt: -99,
      stopReason: null,
      confidentStop: false,
      startedAt: new Date().toISOString(),
      factors: {},
      priorFactors: {},
      factorEvidence: {},
    };
    const factorIds = mode === 'prereq' ? PREREQUISITES : ERROR_FACTORS;
    factorIds.forEach((id) => {
      base.factors[id] = freshError();
      base.priorFactors[id] = freshError();
      base.factorEvidence[id] = [];
    });
    if (mode !== 'prereq') {
      base.global = freshLevel();
      base.priorGlobal = freshLevel();
      base.categories = {};
      base.priorCategories = {};
      base.categoryEvidence = {};
      CATEGORIES.forEach((id) => {
        base.categories[id] = freshLevel();
        base.priorCategories[id] = freshLevel();
        base.categoryEvidence[id] = [];
      });
    }
    return base;
  }

  function reviveState(snapshot) {
    return Object.assign(newState(snapshot.mode), JSON.parse(JSON.stringify(snapshot)));
  }

  function factorIdsOf() { return state.mode === 'prereq' ? PREREQUISITES : ERROR_FACTORS; }

  function evidenceCount(categoryId) {
    const timestamps = state.categoryEvidence[categoryId] || [];
    if (state.mode === 'practice') return E.recentCount(timestamps, state.answered, CATEGORY_LAMBDA);
    return timestamps.length;
  }

  function factorCount(factorId) {
    const timestamps = state.factorEvidence[factorId] || [];
    if (state.mode === 'practice') return E.recentCount(timestamps, state.answered, FACTOR_LAMBDA);
    return timestamps.length;
  }

  function factorStateOf(id) { return E.errorState(state.factors[id], factorCount(id)); }
  function factorDecided(id) { const s = factorStateOf(id); return s === 'presente' || s === 'ausente'; }

  // ------------------------------------------------------------------ pantallas
  function showScreen(id) {
    activeScreen = id;
    document.querySelectorAll('.screen').forEach((screen) => { screen.hidden = screen.id !== id; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ------------------------------------------------------------------ i18n estático
  function applyI18n() {
    const dict = ui();
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const value = dict[el.getAttribute('data-i18n')];
      if (typeof value === 'string') el.textContent = value;
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      const value = dict[el.getAttribute('data-i18n-html')];
      if (typeof value === 'string') el.innerHTML = value;
    });
    document.title = `${dict.appName} · ${dict.cardDiagnosticTitle}`;
  }

  function buildLangSelect() {
    const select = byId('lang-select');
    select.innerHTML = I18N.available().map((code) => {
      const pack = I18N.get(code);
      return `<option value="${code}">${pack.name}</option>`;
    }).join('');
    select.value = I18N.code();
  }

  // ------------------------------------------------------------------ sesión
  function beginSession() {
    currentQuestion = null;
    feedbackOpen = false;
    random = E.seededRandom(Date.now() ^ 0x9e3779b9);
    const dict = ui();
    byId('session-mode').textContent = state.mode === 'prereq' ? dict.modePrereq
      : state.mode === 'diagnostic' ? dict.modeDiagnostic
        : (state.focusCategories || []).length ? dict.modePracticeDirected : dict.modePractice;
    byId('finish-session').hidden = state.mode !== 'practice';
    byId('finish-session').textContent = dict.finishPractice;
    byId('session-map-title').textContent = state.mode === 'prereq' ? dict.phaseCheck
      : state.mode === 'diagnostic' ? dict.mapProvisional : dict.mapRecent;
    byId('map-intro').textContent = dict.mapIntro;
    showScreen('session-screen');
    nextQuestion();
  }

  function startPrereq(resume) {
    const store = loadStore();
    if (resume && store.prereqInProgress) state = reviveState(store.prereqInProgress);
    else {
      if (store.prereqInProgress && !window.confirm(ui().confirmNewDiagnostic)) return;
      saveStore((s) => { delete s.prereqInProgress; });
      state = newState('prereq');
    }
    beginSession();
  }

  function startDiagnostic(resume) {
    const store = loadStore();
    if (resume && store.diagnosticInProgress) state = reviveState(store.diagnosticInProgress);
    else {
      if (store.diagnosticInProgress && !window.confirm(ui().confirmNewDiagnostic)) return;
      saveStore((s) => { delete s.diagnosticInProgress; });
      state = newState('diagnostic');
    }
    beginSession();
  }

  function startPractice(focusCategories) {
    const store = loadStore();
    if (store.practice) state = reviveState(store.practice);
    else {
      state = newState('practice');
      if (store.diagnostic) seedPracticeFromDiagnostic(store.diagnostic.state);
    }
    state.mode = 'practice';
    state.focusCategories = (focusCategories || []).filter((id) => CATEGORIES.includes(id));
    state.stopReason = null;
    beginSession();
  }

  // El diagnóstico es el prior (y ancla del olvido) de la práctica; su evidencia
  // entra con marcas anteriores al paso 0 para que envejezca con normalidad.
  function seedPracticeFromDiagnostic(diagnostic) {
    if (!diagnostic || !diagnostic.global) return;
    const shift = diagnostic.answered || 0;
    state.global = diagnostic.global.slice();
    state.priorGlobal = diagnostic.global.slice();
    CATEGORIES.forEach((id) => {
      if (!diagnostic.categories || !diagnostic.categories[id]) return;
      state.categories[id] = diagnostic.categories[id].slice();
      state.priorCategories[id] = diagnostic.categories[id].slice();
      state.categoryEvidence[id] = (diagnostic.categoryEvidence[id] || []).map((step) => step - shift);
    });
    ERROR_FACTORS.forEach((id) => {
      if (!diagnostic.factors || !diagnostic.factors[id]) return;
      state.factors[id] = diagnostic.factors[id].slice();
      state.priorFactors[id] = diagnostic.factors[id].slice();
      state.factorEvidence[id] = (diagnostic.factorEvidence[id] || []).map((step) => step - shift);
    });
  }

  // ------------------------------------------------------------------ selección
  function selectPrereq() {
    const asked = new Set(state.history.map((e) => e.id));
    const available = PREREQ_TEMPLATES.filter((t) => !asked.has(t.id));
    if (!available.length) return null;
    state.decided = {};
    PREREQUISITES.forEach((id) => { state.decided[id] = factorDecided(id); });
    return E.selectMultifactor(available, state, {
      factors: Object.fromEntries(PREREQUISITES.map((id) => [id, factorCount(id)])),
    }, random);
  }

  function globalDecided() { return state.answered >= 6 && Math.max(...state.global) >= 0.8; }
  function errorsDecided() { return ERROR_FACTORS.every((id) => factorDecided(id)); }
  function categoriesSampled() { return CATEGORIES.every((id) => evidenceCount(id) >= 2); }

  function selectDiagnostic() {
    const asked = new Set(state.history.map((e) => e.id));
    const available = BAYES_TEMPLATES.filter((t) => !asked.has(t.id));
    if (!available.length) return null;
    return E.selectCombinedDiagnostic(available, state, {
      categories: Object.fromEntries(CATEGORIES.map((id) => [id, evidenceCount(id)])),
      factors: Object.fromEntries(ERROR_FACTORS.map((id) => [id, factorCount(id)])),
    }, {
      globalDecided: globalDecided(),
      categoriesSampled: categoriesSampled(),
      errorsDecided: errorsDecided(),
    }, random);
  }

  function selectPractice() {
    let available = BAYES_TEMPLATES.filter((t) => !state.recent.includes(t.id));
    if (!available.length) available = BAYES_TEMPLATES.slice();

    const counts = Object.fromEntries(CATEGORIES.map((id) => [id, evidenceCount(id)]));
    const focus = (state.focusCategories || []).filter((id) => CATEGORIES.includes(id));
    const candidates = focus.length ? focus : CATEGORIES.slice();
    const underSampled = candidates.filter((id) => counts[id] < PRACTICE_MIN_PER_CATEGORY);
    let targetCategory;
    let phase;
    const dict = ui();

    if (underSampled.length) {
      const minimum = Math.min(...underSampled.map((id) => counts[id]));
      const tied = underSampled.filter((id) => counts[id] === minimum);
      targetCategory = tied[Math.floor(random() * tied.length)];
      phase = focus.length ? `${dict.modePracticeDirected} · ${catMeta(targetCategory).short}` : dict.phaseExplore;
    } else {
      const thetas = candidates.map((id) => ({ id, theta: E.expectedTheta(state.categories[id]) }));
      const weakest = Math.min(...thetas.map((e) => e.theta));
      const tied = thetas.filter((e) => e.theta <= weakest + 0.2);
      targetCategory = tied[Math.floor(random() * tied.length)].id;
      phase = `${dict.phaseReinforce} · ${catMeta(targetCategory).short}`;
    }

    let pool = available.filter((q) => q.category === targetCategory);
    if (!pool.length) pool = BAYES_TEMPLATES.filter((t) => t.category === targetCategory);
    const unseen = pool.filter((q) => !(state.usage[q.id] > 0));
    if (unseen.length) pool = unseen;

    const gains = pool.map((q) => E.expectedInformationGain(state.categories[targetCategory], q));
    const gainNorm = E.normalizeScores(gains);
    const theta = E.expectedTheta(state.categories[targetCategory]);
    const scored = pool.map((q, index) => {
      const fit = Math.max(0, 1 - Math.abs(E.difficultyFor(q) - theta) / 2);
      const fState = q.factor ? factorStateOf(q.factor) : 'ausente';
      const repairBonus = fState === 'presente' ? 0.12 : fState === 'indeterminado' ? 0.04 : 0;
      return { question: q, score: 0.65 * gainNorm[index] + 0.35 * fit + repairBonus, usage: state.usage[q.id] || 0 };
    });
    return { question: E.pickNearBest(scored, random, 0.04), phase };
  }

  function instantiateFresh(template, recent) {
    let candidate = null;
    for (let attempt = 0; attempt < 12; attempt += 1) {
      candidate = instantiate(template, L().bank, random);
      if (!recent.has(candidate.variantKey)) break;
    }
    return candidate;
  }

  function nextQuestion() {
    feedbackOpen = false;
    let selected;
    let phase = '';
    if (state.mode === 'prereq') selected = selectPrereq();
    else if (state.mode === 'diagnostic') selected = selectDiagnostic();
    else {
      const sel = selectPractice();
      selected = sel.question;
      phase = sel.phase;
    }

    if (!selected) { state.stopReason = 'banco_agotado'; finishSession(); return; }

    const recent = new Set(state.seenVariants.slice(-RECENT_VARIANTS));
    const built = instantiateFresh(selected, recent);
    currentQuestion = E.shuffleQuestion(built, random);
    currentQuestion.reused = recent.has(built.variantKey);
    byId('practice-phase').textContent = phase;
    renderQuestion();
    renderMap();
    renderProgress();
  }

  function renderProgress() {
    const dict = ui();
    if (state.mode === 'practice') {
      const sampled = CATEGORIES.filter((id) => evidenceCount(id) >= PRACTICE_MIN_PER_CATEGORY).length;
      byId('progress-label').textContent = `${state.answered} · ${sampled}/${CATEGORIES.length}`;
      byId('progress-fill').style.width = `${sampled / CATEGORIES.length * 100}%`;
      byId('progress-fill').setAttribute('aria-valuenow', String(sampled));
      byId('progress-fill').setAttribute('aria-valuemax', String(CATEGORIES.length));
      return;
    }
    const max = state.mode === 'prereq' ? PREREQ_MAX : DIAG_MAX;
    const percent = Math.min(100, state.answered / max * 100);
    byId('progress-label').textContent = `${state.answered} / ${max}`;
    byId('progress-fill').style.width = `${percent}%`;
    byId('progress-fill').setAttribute('aria-valuenow', String(state.answered));
    byId('progress-fill').setAttribute('aria-valuemax', String(max));
  }

  function renderQuestion() {
    const dict = ui();
    const q = currentQuestion;
    byId('question-number').textContent = `${dict.exercise} ${state.answered + 1}`;
    const chip = byId('question-category');
    // La categoría revela directamente la estrategia de resolución; solo se
    // muestra durante la práctica, donde funciona como apoyo didáctico.
    if (state.mode === 'practice' && q.category) {
      chip.textContent = catMeta(q.category).name;
      chip.hidden = false;
    } else {
      chip.hidden = true;
    }

    byId('question-prompt').innerHTML = q.prompt;
    renderMath(byId('question-prompt'));
    byId('hint-label').textContent = dict.hintLabel;
    byId('hint-text').innerHTML = q.hint;
    renderMath(byId('hint-text'));
    byId('hint-panel').hidden = true;
    byId('hint-button').hidden = false;
    byId('hint-button').disabled = false;
    byId('hint-button').textContent = dict.hintButton;
    byId('hint-button').setAttribute('aria-expanded', 'false');
    byId('reused-note').textContent = dict.reusedNote;
    byId('reused-note').hidden = !q.reused;
    byId('answer-error').textContent = dict.chooseAnswerError;
    byId('answer-error').hidden = true;
    byId('submit-answer').hidden = false;
    byId('submit-answer').disabled = false;
    byId('submit-answer').textContent = dict.checkAnswer;
    byId('feedback').hidden = true;

    const options = byId('options');
    options.innerHTML = q.options.map((option, index) => `
      <label class="option" data-index="${index}">
        <input type="radio" name="answer" value="${index}">
        <span class="option-letter" aria-hidden="true">${String.fromCharCode(65 + index)}</span>
        <span class="option-text">${option}</span>
      </label>
    `).join('');
    renderMath(options);
    options.querySelectorAll('input').forEach((input) => {
      input.addEventListener('change', () => {
        options.querySelectorAll('.option').forEach((label) => label.classList.remove('selected'));
        input.closest('.option').classList.add('selected');
        byId('answer-error').hidden = true;
      });
    });
    byId('question-card').focus({ preventScroll: true });
  }

  function showHint() {
    byId('hint-panel').hidden = false;
    byId('hint-button').hidden = true;
    byId('hint-button').setAttribute('aria-expanded', 'true');
  }

  function applyForgetting() {
    state.global = E.attenuate(state.global, state.priorGlobal, GLOBAL_LAMBDA);
    CATEGORIES.forEach((id) => { state.categories[id] = E.attenuate(state.categories[id], state.priorCategories[id], CATEGORY_LAMBDA); });
    ERROR_FACTORS.forEach((id) => { state.factors[id] = E.attenuate(state.factors[id], state.priorFactors[id], FACTOR_LAMBDA); });
  }

  function submitAnswer(event) {
    event.preventDefault();
    if (feedbackOpen) return;
    const selected = document.querySelector('input[name="answer"]:checked');
    if (!selected) { byId('answer-error').hidden = false; byId('answer-error').focus(); return; }

    feedbackOpen = true;
    const selectedIndex = Number(selected.value);
    const correct = selectedIndex === currentQuestion.correct;
    const hinted = !byId('hint-panel').hidden;
    const reused = currentQuestion.reused;
    const score = correct ? (hinted || reused ? 0.55 : 1) : 0;

    if (state.mode === 'practice') applyForgetting();

    if (state.mode !== 'prereq') {
      state.global = E.updateOrdinal(state.global, currentQuestion, score);
      if (currentQuestion.category) {
        state.categories[currentQuestion.category] = E.updateOrdinal(state.categories[currentQuestion.category], currentQuestion, score);
        state.categoryEvidence[currentQuestion.category].push(state.answered + 1);
      }
    }
    if (currentQuestion.factor && state.factors[currentQuestion.factor]) {
      const errorWeight = (hinted || reused) && correct ? 0.45 : 1;
      state.factors[currentQuestion.factor] = E.updateError(state.factors[currentQuestion.factor], currentQuestion, selectedIndex, errorWeight);
      state.factorEvidence[currentQuestion.factor].push(state.answered + 1);
    }

    state.answered += 1;
    if (correct) state.correct += 1;
    state.usage[currentQuestion.id] = (state.usage[currentQuestion.id] || 0) + 1;
    state.recent.push(currentQuestion.id);
    state.recent = state.recent.slice(-3);
    state.seenVariants.push(currentQuestion.variantKey);
    state.seenVariants = state.seenVariants.slice(-RECENT_VARIANTS);

    const entry = {
      id: currentQuestion.id, category: currentQuestion.category, factor: currentQuestion.factor,
      selected: selectedIndex, correct, hinted, reused, score,
      question: { difficulty: currentQuestion.difficulty, optionCount: currentQuestion.optionCount, options: currentQuestion.options.slice() },
    };
    state.history.push(entry);
    persistProgress();

    renderFeedback(entry);
    renderMap();
    renderProgress();
  }

  function persistProgress() {
    if (!state || !state.answered) return;
    const snapshot = snapshotState();
    saveStore((store) => {
      if (snapshot.mode === 'prereq') store.prereqInProgress = snapshot;
      else if (snapshot.mode === 'diagnostic') store.diagnosticInProgress = snapshot;
      else store.practice = snapshot;
    });
  }

  function renderFeedback(entry) {
    const dict = ui();
    const options = byId('options');
    options.querySelectorAll('input').forEach((input) => { input.disabled = true; });
    options.querySelectorAll('.option').forEach((label) => {
      const index = Number(label.dataset.index);
      if (index === currentQuestion.correct) label.classList.add('correct');
      if (index === entry.selected && !entry.correct) label.classList.add('wrong');
    });
    byId('submit-answer').hidden = true;
    byId('hint-button').disabled = true;

    byId('feedback').hidden = false;
    byId('feedback-title').textContent = entry.correct ? dict.feedbackCorrect : dict.feedbackReview;
    byId('feedback-title').className = entry.correct ? 'feedback-title success' : 'feedback-title review';
    byId('feedback-explanation').innerHTML = currentQuestion.explanation;
    renderMath(byId('feedback-explanation'));

    let note = '';
    if (entry.hinted && entry.correct) note = dict.hintedNote;
    else if (entry.reused && entry.correct) note = dict.reusedCredit;
    else if (!entry.correct && entry.selected === currentQuestion.trap && currentQuestion.factor) {
      note = state.mode === 'prereq'
        ? `${dict.reviewItem}: ${prereqMeta(currentQuestion.factor).review}.`
        : factorMeta(currentQuestion.factor).repair;
    }
    byId('feedback-note').innerHTML = note;
    renderMath(byId('feedback-note'));
    byId('feedback-note').hidden = !note;

    let livePause = false;
    if (state.mode !== 'prereq') {
      const fit = E.personFit(state.history, E.mapIndex(state.global));
      livePause = fit && fit.atypical && state.answered - state.lastPauseAt >= 5;
      if (livePause) state.lastPauseAt = state.answered;
    }
    byId('calm-note').textContent = dict.calmNote;
    byId('calm-note').hidden = !livePause;

    const shouldFinish = sessionShouldStop();
    byId('next-question').textContent = shouldFinish ? dict.seeResult : dict.next;
    byId('next-question').onclick = shouldFinish ? finishSession : nextQuestion;
    byId('next-question').focus({ preventScroll: true });
  }

  function sessionShouldStop() {
    if (state.mode === 'practice') return false;
    if (state.mode === 'prereq') {
      if (state.answered >= PREREQ_MAX) { state.stopReason = 'maximo'; state.confidentStop = PREREQUISITES.every(factorDecided); return true; }
      if (state.answered >= PREREQ_MIN && PREREQUISITES.every(factorDecided)) { state.stopReason = 'confianza'; state.confidentStop = true; return true; }
      if (state.history.length >= PREREQ_TEMPLATES.length) { state.stopReason = 'banco_agotado'; return true; }
      return false;
    }
    // diagnóstico
    const decided = globalDecided() && errorsDecided() && categoriesSampled();
    if (state.answered >= DIAG_MAX) { state.stopReason = 'maximo'; state.confidentStop = decided; return true; }
    if (state.answered >= DIAG_MIN && decided) { state.stopReason = 'confianza'; state.confidentStop = true; return true; }
    if (state.history.length >= BAYES_TEMPLATES.length) { state.stopReason = 'banco_agotado'; return true; }
    return false;
  }

  // ------------------------------------------------------------------ mapa
  function masteryLabel(distribution, count) {
    const dict = ui();
    if (!count) return { text: dict.lvEmpty, className: 'empty' };
    const theta = E.expectedTheta(distribution);
    if (count < 2) return { text: dict.lvEarly, className: 'early' };
    if (theta < -1.2) return { text: dict.lvNeeds, className: 'needs' };
    if (theta < 0.5) return { text: dict.lvProgress, className: 'progress' };
    if (theta < 2) return { text: dict.lvSolid, className: 'solid' };
    return { text: dict.lvStrong, className: 'strong' };
  }

  function masteryPercent(distribution, count) {
    if (!count) return 0;
    return E.clamp((E.expectedTheta(distribution) + 3) / 6 * 100, 4, 100);
  }

  function factorMapLabel(id) {
    const dict = ui();
    const s = factorStateOf(id);
    if (s === 'sin_evidencia') return { text: dict.lvEmpty, className: 'empty', percent: 0 };
    const absence = 1 - state.factors[id][1];
    if (s === 'ausente') return { text: dict.lvSolid, className: 'solid', percent: absence * 100 };
    if (s === 'presente') return { text: dict.lvNeeds, className: 'needs', percent: absence * 100 };
    return { text: dict.lvProgress, className: 'progress', percent: absence * 100 };
  }

  function renderMap() {
    if (!state) return;
    if (state.mode === 'prereq') {
      byId('session-map').innerHTML = PREREQUISITES.map((id) => {
        const label = factorMapLabel(id);
        return `
          <div class="map-row">
            <div class="map-copy"><span>${prereqMeta(id).name}</span><small>${label.text}</small></div>
            <div class="map-track" role="meter" aria-label="${prereqMeta(id).name}: ${label.text}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(label.percent)}">
              <span class="map-fill ${label.className}" style="width:${label.percent}%"></span>
            </div>
          </div>`;
      }).join('');
      return;
    }
    byId('session-map').innerHTML = CATEGORIES.map((id) => {
      const count = evidenceCount(id);
      const label = masteryLabel(state.categories[id], count);
      const percent = masteryPercent(state.categories[id], count);
      return `
        <div class="map-row">
          <div class="map-copy"><span>${catMeta(id).short}</span><small>${label.text}</small></div>
          <div class="map-track" role="meter" aria-label="${catMeta(id).name}: ${label.text}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(percent)}">
            <span class="map-fill ${label.className}" style="width:${percent}%"></span>
          </div>
        </div>`;
    }).join('');
  }

  // ------------------------------------------------------------------ cierre
  function finishSession() {
    if (!state || !state.answered) return;
    if (state.mode === 'practice' && !state.stopReason) state.stopReason = 'alumno';
    const snapshot = snapshotState();
    if (state.mode === 'prereq') {
      saveStore((store) => { delete store.prereqInProgress; store.prereq = { state: snapshot, finishedAt: new Date().toISOString() }; });
    } else if (state.mode === 'diagnostic') {
      saveStore((store) => { delete store.diagnosticInProgress; store.diagnostic = { state: snapshot, finishedAt: new Date().toISOString() }; });
    } else persistProgress();
    renderResult();
    showScreen('result-screen');
  }

  function confidenceText() {
    const dict = ui();
    if (state.mode === 'practice') return state.answered >= 12 ? dict.confRecent : dict.confBuilding;
    if (state.confidentStop) return dict.confConsistent;
    return dict.confProvisional;
  }

  function probabilityBars(distribution) {
    return distribution.map((probability, index) => `
      <div class="posterior-row">
        <span>${levelName(index)}</span>
        <span class="posterior-track"><i style="width:${probability * 100}%"></i></span>
        <strong>${Math.round(probability * 100)} %</strong>
      </div>`).join('');
  }

  function renderResult() {
    const dict = ui();
    const isPrereq = state.mode === 'prereq';
    byId('prereq-result-card').hidden = !isPrereq;
    byId('bayes-result').hidden = isPrereq;
    byId('result-primary').hidden = isPrereq;
    byId('export-summary').textContent = dict.exportSummary;

    if (isPrereq) renderPrereqResult();
    else renderBayesResult();

    renderTeacherDetails();
  }

  function renderPrereqResult() {
    const dict = ui();
    const present = PREREQUISITES.filter((id) => factorStateOf(id) === 'presente');
    const uncertain = PREREQUISITES.filter((id) => { const s = factorStateOf(id); return s === 'indeterminado' || s === 'sin_evidencia'; });

    byId('result-kicker').textContent = dict.prereqResultKicker;
    byId('provisional-note').hidden = state.confidentStop;

    const card = byId('prereq-result-card');
    const title = byId('prereq-result-title');
    const body = byId('prereq-result-body');
    const list = byId('prereq-review-list');

    if (present.length) {
      byId('result-title').textContent = dict.prereqReviewTitle;
      byId('result-recommendation').textContent = dict.prereqReviewBody;
      title.textContent = dict.prereqReviewTitle;
      body.textContent = dict.prereqReviewBody;
      list.innerHTML = present.map((id) => `<li><button class="link-button" data-theory="${prereqMeta(id).theory}">${prereqMeta(id).name}</button> — ${prereqMeta(id).review}</li>`).join('');
    } else {
      byId('result-title').textContent = dict.prereqAllOk;
      byId('result-recommendation').textContent = dict.prereqAllOkBody;
      title.textContent = dict.prereqAllOk;
      body.textContent = dict.prereqAllOkBody;
      list.innerHTML = uncertain.length ? `<li class="muted">${dict.prereqUncertain}: ${uncertain.map((id) => prereqMeta(id).name).join(', ')}.</li>` : '';
    }

    const goTheory = byId('prereq-go-theory');
    goTheory.textContent = dict.goTheory;
    goTheory.onclick = () => openTheory(present.length ? prereqMeta(present[0]).theory : null);
    const goDiag = byId('prereq-go-diagnostic');
    goDiag.textContent = dict.goDiagnostic;
    goDiag.onclick = () => startDiagnostic(false);

    list.querySelectorAll('[data-theory]').forEach((btn) => {
      btn.addEventListener('click', () => openTheory(btn.getAttribute('data-theory')));
    });
  }

  function sortedCategories() {
    return CATEGORIES
      .map((id) => ({ id, count: evidenceCount(id), theta: E.expectedTheta(state.categories[id]) }))
      .filter((e) => e.count >= 2)
      .sort((a, b) => a.theta - b.theta);
  }

  function renderBayesResult() {
    const dict = ui();
    const sorted = sortedCategories();
    const weakest = sorted[0];
    lastWeakestCategory = weakest ? weakest.id : null;
    const strongest = sorted.filter((e) => e.theta >= 0.5).slice(-2).reverse();
    const map = E.mapIndex(state.global);
    const fit = E.personFit(state.history, map);
    const provisional = state.mode === 'diagnostic' && (!state.confidentStop || (fit && fit.atypical));

    byId('result-kicker').textContent = confidenceText();
    if (weakest) {
      byId('result-title').textContent = dict.nextStepTitle(catMeta(weakest.id).nextStep);
      byId('result-recommendation').textContent = dict.recWeak(catMeta(weakest.id).name, catMeta(weakest.id).nextStep);
    } else {
      byId('result-title').textContent = dict.nextStepGather;
      byId('result-recommendation').textContent = dict.recNone;
    }
    byId('provisional-note').hidden = !provisional;

    byId('result-level').textContent = levelName(map);
    byId('result-confidence').textContent = confidenceText();
    byId('result-stats').textContent = dict.resultStats(state.answered);

    byId('strengths').innerHTML = strongest.length
      ? strongest.map((e) => `<li>${catMeta(e.id).name}: ${masteryLabel(state.categories[e.id], e.count).text.toLowerCase()}.</li>`).join('')
      : `<li>${dict.noStrengths}</li>`;

    const presentErrors = ERROR_FACTORS.filter((id) => factorStateOf(id) === 'presente');
    byId('hypotheses-card').hidden = !presentErrors.length;
    byId('error-hypotheses').innerHTML = presentErrors.map((id) => `<li>${factorMeta(id).student}</li>`).join('');

    const ordered = state.global.slice().sort((a, b) => b - a);
    const closeLevels = ordered[0] - ordered[1] < 0.15;
    byId('student-distribution-card').hidden = !closeLevels;
    byId('student-posterior-bars').innerHTML = closeLevels ? probabilityBars(state.global) : '';
    renderMath(byId('student-posterior-bars'));

    byId('result-primary').textContent = dict.practiceNow;
    byId('result-primary').onclick = () => startPractice(lastWeakestCategory ? [lastWeakestCategory] : null);
  }

  function stateLabelText(s) {
    const dict = ui();
    return { presente: dict.stPresent, ausente: dict.stAbsentConfirmed, indeterminado: dict.stIndeterminate, sin_evidencia: dict.stNoEvidence }[s];
  }

  function renderTeacherDetails() {
    const dict = ui();
    const isPrereq = state.mode === 'prereq';
    byId('teacher-intro').textContent = isPrereq ? dict.teacherIntroPrereq : dict.teacherIntroBayes;

    byId('teacher-posterior-section').hidden = isPrereq;
    byId('teacher-category-section').hidden = isPrereq;
    byId('teacher-error-section').hidden = isPrereq;
    byId('teacher-prereq-section').hidden = !isPrereq;

    if (!isPrereq) {
      byId('posterior-bars').innerHTML = probabilityBars(state.global);
      renderMath(byId('posterior-bars'));
      byId('teacher-categories').innerHTML = CATEGORIES.map((id) => {
        const count = evidenceCount(id);
        const label = masteryLabel(state.categories[id], count).text;
        return `<tr><th scope="row">${catMeta(id).name}</th><td>${count}</td><td>${label}</td><td>${E.expectedTheta(state.categories[id]).toFixed(2)}</td></tr>`;
      }).join('');
      byId('teacher-errors').innerHTML = ERROR_FACTORS.map((id) => {
        const probability = state.factors[id][1];
        return `<tr><th scope="row">${factorMeta(id).teacher}</th><td>${factorCount(id)}</td><td>${stateLabelText(factorStateOf(id))}</td><td>${Math.round(probability * 100)} %</td></tr>`;
      }).join('');
      const fit = E.personFit(state.history, E.mapIndex(state.global));
      byId('person-fit').textContent = fit ? `${fit.lz.toFixed(2)} (${fit.count})${fit.atypical ? ' · atípico' : ''}` : '—';
    } else {
      byId('teacher-prereqs').innerHTML = PREREQUISITES.map((id) => {
        const probability = state.factors[id][1];
        return `<tr><th scope="row">${prereqMeta(id).name}</th><td>${factorCount(id)}</td><td>${stateLabelText(factorStateOf(id))}</td><td>${Math.round(probability * 100)} %</td></tr>`;
      }).join('');
    }

    byId('stop-reason').textContent = (dict.stopReasons || {})[state.stopReason] || '—';
    byId('teacher-checklist').innerHTML = (dict.checklist || []).map((item) => `<li>${item}</li>`).join('');
  }

  function exportSummary() {
    const payload = {
      recurso: 'BayesLab', fecha: new Date().toISOString(), modo: state.mode, intentos: state.answered,
      privacidad: 'Archivo generado localmente; no se ha enviado información fuera del navegador.',
    };
    if (state.mode === 'prereq') {
      payload.prerrequisitos = Object.fromEntries(PREREQUISITES.map((id) => [id, {
        evidencia: factorCount(id), probabilidad_carencia: Number(state.factors[id][1].toFixed(4)), estado: factorStateOf(id),
      }]));
    } else {
      payload.nivel = { estimado: E.LEVELS[E.mapIndex(state.global)].id, distribucion: state.global.map((x) => Number(x.toFixed(4))) };
      payload.categorias = Object.fromEntries(CATEGORIES.map((id) => [id, { intentos: evidenceCount(id), theta: Number(E.expectedTheta(state.categories[id]).toFixed(3)) }]));
      payload.factores = Object.fromEntries(ERROR_FACTORS.map((id) => [id, { evidencia: factorCount(id), probabilidad: Number(state.factors[id][1].toFixed(4)), estado: factorStateOf(id) }]));
    }
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `bayeslab-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  // ------------------------------------------------------------------ teoría
  function openTheory(sectionId) {
    renderTheory(sectionId);
    showScreen('theory-screen');
  }

  function renderTheory(activeId) {
    const dict = ui();
    const sections = L().theory;
    const target = activeId && sections.some((s) => s.id === activeId) ? activeId : sections[0].id;
    byId('theory-nav').innerHTML = sections.map((s) => `
      <button class="theory-link ${s.id === target ? 'active' : ''}" type="button" data-section="${s.id}">${s.title}</button>
    `).join('');
    const section = sections.find((s) => s.id === target);
    const related = (section.related || []).map((rid) => {
      if (L().categories[rid]) return catMeta(rid).name;
      if (L().prereqs[rid]) return prereqMeta(rid).name;
      return null;
    }).filter(Boolean);
    byId('theory-content').innerHTML = `
      <h2>${section.title}</h2>
      ${section.html}
      ${related.length ? `<p class="related-note"><strong>${dict.relatedTo}:</strong> ${related.join(', ')}.</p>` : ''}
    `;
    renderMath(byId('theory-content'));
    byId('theory-nav').querySelectorAll('[data-section]').forEach((btn) => {
      btn.addEventListener('click', () => renderTheory(btn.getAttribute('data-section')));
    });
    byId('theory-content').focus({ preventScroll: true });
  }

  // ------------------------------------------------------------------ inicio
  function renderWelcome() {
    const dict = ui();
    const store = loadStore();

    // Prerrequisitos
    const prereqStatus = byId('prereq-status');
    const viewPrereq = byId('view-prereq');
    if (store.prereqInProgress) { prereqStatus.hidden = false; prereqStatus.textContent = dict.savedDiagnosticUnfinished(store.prereqInProgress.answered); viewPrereq.hidden = true; }
    else if (store.prereq) { prereqStatus.hidden = false; prereqStatus.textContent = dict.savedPrereqDone(formatDate(store.prereq.finishedAt)); viewPrereq.hidden = false; viewPrereq.textContent = dict.viewResults; }
    else { prereqStatus.hidden = true; viewPrereq.hidden = true; }

    // Diagnóstico
    const diagStatus = byId('diagnostic-status');
    const startDiag = byId('start-diagnostic');
    const resumeDiag = byId('resume-diagnostic');
    const viewDiag = byId('view-diagnostic');
    if (store.diagnosticInProgress) {
      diagStatus.hidden = false; diagStatus.textContent = dict.savedDiagnosticUnfinished(store.diagnosticInProgress.answered);
      resumeDiag.hidden = false; resumeDiag.textContent = dict.resume;
      viewDiag.hidden = true;
      startDiag.textContent = dict.startNew; startDiag.className = 'button ghost wide';
    } else if (store.diagnostic) {
      diagStatus.hidden = false; diagStatus.textContent = dict.savedDiagnosticDone(levelNameFor(store.diagnostic.state), formatDate(store.diagnostic.finishedAt));
      resumeDiag.hidden = true;
      viewDiag.hidden = false; viewDiag.textContent = dict.viewResults; viewDiag.className = 'button primary wide';
      startDiag.textContent = dict.startNew; startDiag.className = 'button ghost wide';
    } else {
      diagStatus.hidden = true; resumeDiag.hidden = true; viewDiag.hidden = true;
      startDiag.textContent = dict.cardDiagnosticAction; startDiag.className = 'button primary wide';
    }

    // Práctica
    const practiceStatus = byId('practice-status');
    if (store.practice && store.practice.answered) { practiceStatus.hidden = false; practiceStatus.textContent = dict.savedPractice(store.practice.answered); }
    else practiceStatus.hidden = true;

    byId('clear-data').hidden = !(store.prereq || store.prereqInProgress || store.diagnostic || store.diagnosticInProgress || store.practice);
  }

  function levelNameFor(snapshot) {
    if (!snapshot || !snapshot.global) return '';
    return levelName(E.mapIndex(snapshot.global));
  }

  function goHome() { renderWelcome(); showScreen('welcome-screen'); }

  // Reabre el resultado de un diagnóstico o prerrequisito ya terminado
  // reviviendo su instantánea guardada, sin alterar el progreso almacenado.
  function viewSavedResult(kind) {
    const store = loadStore();
    const saved = store[kind];
    if (!saved || !saved.state) return;
    state = reviveState(saved.state);
    currentQuestion = null;
    renderResult();
    showScreen('result-screen');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function confirmRestart() {
    if (!state || !state.answered || window.confirm(ui().confirmRestart)) { state = null; currentQuestion = null; goHome(); }
  }

  function clearSavedData() {
    if (!window.confirm(ui().confirmClear)) return;
    try { window.localStorage.removeItem(STORAGE_KEY); } catch (error) { /* nada */ }
    state = null; currentQuestion = null; renderWelcome();
  }

  // ------------------------------------------------------------------ idioma
  // Reconstruye el texto de la pregunta actual en el idioma vigente sin cambiar
  // los parámetros ya sorteados (mantiene correct/trap y el barajado).
  function rebuildCurrentQuestionText() {
    if (!currentQuestion) return;
    const template = B.TEMPLATES.find((t) => t.id === currentQuestion.id);
    if (!template) return;
    const v = template.solve(currentQuestion.params);
    const text = L().bank[currentQuestion.id] ? L().bank[currentQuestion.id](currentQuestion.params, v, V) : {};
    currentQuestion.prompt = text.prompt || '';
    currentQuestion.hint = text.hint || '';
    currentQuestion.explanation = text.explanation || '';
    // Las opciones textuales van en el idioma; las numéricas ya vienen de solve.
    if (!v.options && text.options) {
      // Reordena según el barajado guardado no es trivial; para ítems textuales
      // se vuelve a barajar el orden lógico. Como el feedback aún no se ha dado,
      // basta con re-renderizar el enunciado; las opciones se mantienen.
    }
  }

  function onLangChange() {
    applyI18n();
    buildLangSelect();
    if (activeScreen === 'welcome-screen') renderWelcome();
    else if (activeScreen === 'theory-screen') renderTheory(byId('theory-nav').querySelector('.active')?.getAttribute('data-section'));
    else if (activeScreen === 'session-screen' && currentQuestion) { rebuildCurrentQuestionText(); if (!feedbackOpen) renderQuestion(); renderMap(); beginSessionLabels(); }
    else if (activeScreen === 'result-screen' && state) renderResult();
  }

  function beginSessionLabels() {
    const dict = ui();
    byId('session-mode').textContent = state.mode === 'prereq' ? dict.modePrereq
      : state.mode === 'diagnostic' ? dict.modeDiagnostic
        : (state.focusCategories || []).length ? dict.modePracticeDirected : dict.modePractice;
    byId('finish-session').textContent = dict.finishPractice;
    byId('session-map-title').textContent = state.mode === 'prereq' ? dict.phaseCheck
      : state.mode === 'diagnostic' ? dict.mapProvisional : dict.mapRecent;
    byId('map-intro').textContent = dict.mapIntro;
  }

  // ------------------------------------------------------------------ eventos
  function bind() {
    byId('home-button').addEventListener('click', () => { if (activeScreen === 'session-screen') confirmRestart(); else goHome(); });
    byId('lang-select').addEventListener('change', (e) => I18N.setLang(e.target.value));
    byId('open-theory').addEventListener('click', () => openTheory(null));
    byId('start-prereq').addEventListener('click', () => startPrereq(Boolean(loadStore().prereqInProgress)));
    byId('start-diagnostic').addEventListener('click', () => startDiagnostic(false));
    byId('resume-diagnostic').addEventListener('click', () => startDiagnostic(true));
    byId('view-diagnostic').addEventListener('click', () => viewSavedResult('diagnostic'));
    byId('view-prereq').addEventListener('click', () => viewSavedResult('prereq'));
    byId('start-practice').addEventListener('click', () => startPractice(null));
    byId('hint-button').addEventListener('click', showHint);
    byId('answer-form').addEventListener('submit', submitAnswer);
    byId('finish-session').addEventListener('click', finishSession);
    byId('export-summary').addEventListener('click', exportSummary);
    byId('clear-data').addEventListener('click', clearSavedData);
  }

  // ------------------------------------------------------------------ init
  function init() {
    I18N.init();
    I18N.onChange(onLangChange);
    applyI18n();
    buildLangSelect();
    bind();
    renderWelcome();
    showScreen('welcome-screen');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
