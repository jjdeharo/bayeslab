(function (root, factory) {
  let E = root.BayesEngine;
  let B = root.BayesBank;
  if (typeof module === 'object' && module.exports) {
    E = require('./engine.js');
    B = require('./questions.js');
    module.exports = factory(E, B);
  } else {
    root.BayesValidation = factory(E, B);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (E, B) {
  'use strict';

  const { CATEGORIES, ERROR_FACTORS, PREREQUISITES, BAYES_TEMPLATES, PREREQ_TEMPLATES } = B;
  const DIAG_MIN = 8;
  const DIAG_MAX = Math.min(14, BAYES_TEMPLATES.length);
  const PREREQ_MIN = 6;
  const PREREQ_MAX = PREREQ_TEMPLATES.length;

  function seeded(seed) {
    let state = (Number(seed) || 1) >>> 0;
    return function () {
      state += 0x6D2B79F5;
      let v = state;
      v = Math.imul(v ^ (v >>> 15), v | 1);
      v ^= v + Math.imul(v ^ (v >>> 7), v | 61);
      return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
    };
  }

  function sampleIndex(dist, rng) {
    let cursor = rng();
    for (let i = 0; i < dist.length; i += 1) { cursor -= dist[i]; if (cursor <= 0) return i; }
    return dist.length - 1;
  }

  function randomWrong(q, rng) {
    const wrong = [];
    for (let i = 0; i < q.optionCount; i += 1) if (i !== q.correct) wrong.push(i);
    return wrong[Math.floor(rng() * wrong.length)];
  }

  // ---- Diagnóstico de nivel (perfil A+C): separabilidad de los 4 niveles ----
  function newBayesState() {
    const s = { global: E.UNIFORM_LEVEL_PRIOR.slice(), categories: {}, factors: {}, categoryEvidence: {}, factorEvidence: {}, usage: {}, answered: 0, asked: new Set() };
    CATEGORIES.forEach((id) => { s.categories[id] = E.UNIFORM_LEVEL_PRIOR.slice(); s.categoryEvidence[id] = []; });
    ERROR_FACTORS.forEach((id) => { s.factors[id] = E.ERROR_PRIOR.slice(); s.factorEvidence[id] = []; });
    return s;
  }

  function bayesStatus(s) {
    const globalDecided = s.answered >= 6 && Math.max(...s.global) >= 0.8;
    const categoriesSampled = CATEGORIES.every((id) => s.categoryEvidence[id].length >= 2);
    const errorsDecided = ERROR_FACTORS.every((id) => {
      const st = E.errorState(s.factors[id], s.factorEvidence[id].length);
      return st === 'presente' || st === 'ausente';
    });
    return { globalDecided, categoriesSampled, errorsDecided };
  }

  function bayesStop(s) {
    const st = bayesStatus(s);
    const decided = st.globalDecided && st.categoriesSampled && st.errorsDecided;
    if (s.answered >= DIAG_MAX) return true;
    if (s.answered >= DIAG_MIN && decided) return true;
    if (s.asked.size >= BAYES_TEMPLATES.length) return true;
    return false;
  }

  function applyBayes(s, q, sel) {
    const score = sel === q.correct ? 1 : 0;
    s.global = E.updateOrdinal(s.global, q, score);
    s.categories[q.category] = E.updateOrdinal(s.categories[q.category], q, score);
    s.categoryEvidence[q.category].push(s.answered + 1);
    if (q.factor) { s.factors[q.factor] = E.updateError(s.factors[q.factor], q, sel, 1); s.factorEvidence[q.factor].push(s.answered + 1); }
    s.answered += 1;
    s.usage[q.id] = (s.usage[q.id] || 0) + 1;
    s.asked.add(q.id);
  }

  function selectBayes(s, rng) {
    const available = BAYES_TEMPLATES.filter((t) => !s.asked.has(t.id));
    if (!available.length) return null;
    return E.selectCombinedDiagnostic(available, s, {
      categories: Object.fromEntries(CATEGORIES.map((id) => [id, s.categoryEvidence[id].length])),
      factors: Object.fromEntries(ERROR_FACTORS.map((id) => [id, s.factorEvidence[id].length])),
    }, bayesStatus(s), rng);
  }

  // Respondente de nivel: responde por la ICC del modelo; si falla, opción errónea al azar.
  function simLevel(levelIndex, rng) {
    const s = newBayesState();
    const theta = E.LEVELS[levelIndex].theta;
    while (!bayesStop(s)) {
      const q = selectBayes(s, rng);
      if (!q) break;
      const pc = E.probabilityCorrect(theta, q);
      const sel = rng() < pc ? q.correct : randomWrong(q, rng);
      applyBayes(s, q, sel);
    }
    return { map: E.mapIndex(s.global), length: s.answered, confident: bayesStatus(s).globalDecided };
  }

  function runLevelValidation(sims, rng) {
    const n = E.LEVELS.length;
    const confusion = Array.from({ length: n }, () => new Array(n).fill(0));
    let totalLength = 0; let provisional = 0;
    for (let L = 0; L < n; L += 1) {
      for (let i = 0; i < sims; i += 1) {
        const r = simLevel(L, rng);
        confusion[L][r.map] += 1;
        totalLength += r.length;
        if (!r.confident) provisional += 1;
      }
    }
    const perLevel = confusion.map((row, L) => row[L] / sims);
    const balanced = perLevel.reduce((a, b) => a + b, 0) / n;
    return { type: 'level', labels: E.LEVELS.map((l) => l.id), confusion, perHypothesis: perLevel, balancedAccuracy: balanced, meanLength: totalLength / (sims * n), provisionalRate: provisional / (sims * n) };
  }

  // ---- Separabilidad de factores binarios (errores de Bayes o prerrequisitos) ----
  function simFactor(templates, factorIds, activeFactor, present, rng, stopFn, minEvidence) {
    const factors = {}; const evidence = {}; const usage = {}; const asked = new Set();
    factorIds.forEach((id) => { factors[id] = E.ERROR_PRIOR.slice(); evidence[id] = []; });
    let answered = 0;
    const decided = () => factorIds.every((id) => { const st = E.errorState(factors[id], evidence[id].length); return st === 'presente' || st === 'ausente'; });
    while (true) {
      const available = templates.filter((t) => !asked.has(t.id));
      if (!available.length) break;
      const state = { factors, decided: Object.fromEntries(factorIds.map((id) => [id, (function () { const st = E.errorState(factors[id], evidence[id].length); return st === 'presente' || st === 'ausente'; })()])), usage };
      const q = E.selectMultifactor(available, state, { factors: Object.fromEntries(factorIds.map((id) => [id, evidence[id].length])) }, rng);
      if (!q) break;
      // Respuesta bajo el modelo: present-likelihood solo para el factor activo.
      const tables = E.errorOptionLikelihoods(q);
      const usePresent = present && q.factor === activeFactor;
      const sel = sampleIndex(usePresent ? tables.present : tables.absent, rng);
      factors[q.factor] = E.updateError(factors[q.factor], q, sel, 1);
      evidence[q.factor].push(answered + 1);
      usage[q.id] = (usage[q.id] || 0) + 1;
      asked.add(q.id);
      answered += 1;
      if (answered >= minEvidence && decided()) break;
      if (stopFn(answered, asked.size)) break;
    }
    const result = {};
    factorIds.forEach((id) => { result[id] = E.errorState(factors[id], evidence[id].length); });
    return { states: result, length: answered };
  }

  function runFactorValidation(kind, sims, rng) {
    const templates = kind === 'prereq' ? PREREQ_TEMPLATES : BAYES_TEMPLATES;
    const factorIds = kind === 'prereq' ? PREREQUISITES : ERROR_FACTORS;
    const stopFn = kind === 'prereq'
      ? (a, asked) => a >= PREREQ_MAX || asked >= PREREQ_TEMPLATES.length
      : (a, asked) => a >= DIAG_MAX || asked >= BAYES_TEMPLATES.length;
    const minEv = kind === 'prereq' ? PREREQ_MIN : DIAG_MIN;

    const perFactor = {};
    let totalLength = 0; let runs = 0; let indeterminate = 0;
    factorIds.forEach((f) => {
      let truePresent = 0; let trueAbsent = 0;
      for (let i = 0; i < sims; i += 1) {
        const rP = simFactor(templates, factorIds, f, true, rng, stopFn, minEv);
        if (rP.states[f] === 'presente') truePresent += 1;
        else if (rP.states[f] === 'indeterminado' || rP.states[f] === 'sin_evidencia') indeterminate += 1;
        totalLength += rP.length; runs += 1;

        const rA = simFactor(templates, factorIds, f, false, rng, stopFn, minEv);
        if (rA.states[f] === 'ausente') trueAbsent += 1;
        else if (rA.states[f] === 'indeterminado' || rA.states[f] === 'sin_evidencia') indeterminate += 1;
        totalLength += rA.length; runs += 1;
      }
      const sens = truePresent / sims;
      const spec = trueAbsent / sims;
      perFactor[f] = { sensitivity: sens, specificity: spec, balanced: (sens + spec) / 2 };
    });
    const balanced = factorIds.reduce((a, id) => a + perFactor[id].balanced, 0) / factorIds.length;
    return { type: kind, labels: factorIds, perFactor, balancedAccuracy: balanced, meanLength: totalLength / runs, indeterminateRate: indeterminate / runs };
  }

  function runAll(sims, seed) {
    const rng = seeded(seed || 20260711);
    const count = sims || 500;
    return {
      sims: count,
      seed: seed || 20260711,
      level: runLevelValidation(count, rng),
      errors: runFactorValidation('bayes', count, rng),
      prereqs: runFactorValidation('prereq', count, rng),
    };
  }

  return { runAll, runLevelValidation, runFactorValidation, seeded };
});
