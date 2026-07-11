(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.BayesEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  // Escala theta fija según n = 4 hipótesis jerárquicas: {-3, -1, 1, 3}
  // (intervalos de 2, centrada en 0). Los nombres visibles viven en i18n.
  const LEVELS = [
    { id: 'inicial', theta: -3 },
    { id: 'desarrollo', theta: -1 },
    { id: 'consolidado', theta: 1 },
    { id: 'avanzado', theta: 3 },
  ];

  // Dificultades dentro de la mitad central de la escala (theta_max = 3):
  // b en [-1.5, 1.5]. Cinco categorías cualitativas d0..d4.
  const DIFFICULTIES = [-1.5, -0.75, 0, 0.75, 1.5];
  // Prior informativo de un factor de error/carencia: [ausente, presente].
  const ERROR_PRIOR = [0.75, 0.25]; // P(presente) = 0.25
  const UNIFORM_LEVEL_PRIOR = LEVELS.map(() => 1 / LEVELS.length);
  const A_EF = 1.25; // discriminación efectiva objetivo
  const MASTERY_CAP = 0.95; // techo de dominio (modela el descuido / slip)

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function normalize(values) {
    const safe = values.map((value) => (Number.isFinite(value) && value > 0 ? value : 0));
    const sum = safe.reduce((total, value) => total + value, 0);
    if (!sum) return values.map(() => 1 / values.length);
    return safe.map((value) => value / sum);
  }

  function entropy(distribution) {
    return distribution.reduce((total, probability) => {
      if (probability <= 0) return total;
      return total - probability * Math.log2(probability);
    }, 0);
  }

  function difficultyFor(question) {
    const index = clamp(Number(question.difficulty) || 0, 0, DIFFICULTIES.length - 1);
    return DIFFICULTIES[index];
  }

  function optionCountOf(question) {
    return Math.max(2, Number(question.optionCount || question.options?.length || 4));
  }

  // IRT 3PL con a derivada por ítem (a = a_ef / (1 - c)) y techo de dominio.
  function probabilityCorrect(theta, question) {
    const c = 1 / optionCountOf(question);
    const a = A_EF / (1 - c);
    const b = difficultyFor(question);
    const raw = c + (1 - c) / (1 + Math.exp(-a * (theta - b)));
    return Math.min(MASTERY_CAP, raw);
  }

  // Verosimilitud geométrica del crédito parcial: s=1 acierto pleno, s=0 fallo pleno.
  function likelihoodFromScore(probability, score) {
    const s = clamp(score, 0, 1);
    return Math.pow(probability, s) * Math.pow(1 - probability, 1 - s);
  }

  function updateOrdinal(prior, question, score) {
    return normalize(prior.map((belief, index) => {
      const probability = probabilityCorrect(LEVELS[index].theta, question);
      return belief * likelihoodFromScore(probability, score);
    }));
  }

  function posteriorForBinaryOutcome(prior, question, correct) {
    return updateOrdinal(prior, question, correct ? 1 : 0);
  }

  // Ganancia esperada de información promediando sobre acierto/fallo (los dos
  // extremos), coherente con la actualización por crédito parcial geométrico.
  function expectedInformationGain(prior, question) {
    const predictiveCorrect = prior.reduce((total, belief, index) => {
      return total + belief * probabilityCorrect(LEVELS[index].theta, question);
    }, 0);
    const posteriorCorrect = posteriorForBinaryOutcome(prior, question, true);
    const posteriorWrong = posteriorForBinaryOutcome(prior, question, false);
    const expectedEntropy = predictiveCorrect * entropy(posteriorCorrect)
      + (1 - predictiveCorrect) * entropy(posteriorWrong);
    return Math.max(0, entropy(prior) - expectedEntropy);
  }

  function expectedTheta(distribution) {
    return distribution.reduce((total, belief, index) => total + belief * LEVELS[index].theta, 0);
  }

  function mapIndex(distribution) {
    let best = 0;
    for (let index = 1; index < distribution.length; index += 1) {
      if (distribution[index] > distribution[best]) best = index;
    }
    return best;
  }

  // Verosimilitud por opción de un factor binario {ausente, presente}. El
  // distractor `trap` es la respuesta hacia la que empuja el error/carencia.
  function errorOptionLikelihoods(question) {
    const length = optionCountOf(question);
    const correctIndex = question.correct;
    const trapIndex = question.trap;
    const difficulty = clamp(Number(question.difficulty) || 0, 0, DIFFICULTIES.length - 1);
    const indices = Array.from({ length }, (_, index) => index);

    // Ausente no equivale a dominio perfecto: se conserva un fallo residual por
    // dificultad. Nunca por debajo del suelo de azar 1/m ni por encima de 0.95.
    const absentCorrect = clamp(0.82 - difficulty * 0.06, 1 / length, MASTERY_CAP);
    const absentWrong = (1 - absentCorrect) / (length - 1);
    const absent = indices.map((index) => (index === correctIndex ? absentCorrect : absentWrong));

    // Presente: el error atrae activamente hacia el distractor. Las carencias de
    // prerrequisito son más deterministas que un error conceptual sutil de Bayes
    // (si no sabes operar un %, casi siempre fallas), así que concentran más el
    // distractor. Eso mejora la sensibilidad del diagnóstico con pocos intentos.
    const strong = question.phase === 'prereq';
    const presentCorrect = strong
      ? Math.max(1 / length * 0.6, absentCorrect * 0.12)
      : Math.max(1 / length * 0.9, absentCorrect * 0.28);
    const presentTrap = strong ? 0.82 : 0.66;
    const remaining = (1 - presentCorrect - presentTrap) / Math.max(1, length - 2);
    const present = indices.map((index) => {
      if (index === correctIndex) return presentCorrect;
      if (index === trapIndex) return presentTrap;
      return remaining;
    });

    return { absent: normalize(absent), present: normalize(present) };
  }

  function updateError(prior, question, selectedIndex, evidenceWeight) {
    if (!question.factor || question.trap == null) return prior.slice();
    const tables = errorOptionLikelihoods(question);
    const power = clamp(evidenceWeight == null ? 1 : evidenceWeight, 0, 1);
    return normalize([
      prior[0] * Math.pow(tables.absent[selectedIndex], power),
      prior[1] * Math.pow(tables.present[selectedIndex], power),
    ]);
  }

  function errorInformationGain(prior, question) {
    if (!question.factor || question.trap == null) return 0;
    const tables = errorOptionLikelihoods(question);
    let expectedEntropy = 0;
    for (let option = 0; option < optionCountOf(question); option += 1) {
      const predictive = prior[0] * tables.absent[option] + prior[1] * tables.present[option];
      const posterior = normalize([
        prior[0] * tables.absent[option],
        prior[1] * tables.present[option],
      ]);
      expectedEntropy += predictive * entropy(posterior);
    }
    return Math.max(0, entropy(prior) - expectedEntropy);
  }

  // Olvido exponencial anclado al prior: p_i <- p_i^lambda * pi_i^(1-lambda).
  function attenuate(distribution, prior, lambda) {
    return normalize(distribution.map((probability, index) => {
      return Math.pow(Math.max(probability, 1e-12), lambda)
        * Math.pow(Math.max(prior[index], 1e-12), 1 - lambda);
    }));
  }

  // lambda_d = (1 - 1/M)^(1/K_d), con M memoria efectiva y K_d el hueco medio
  // entre actualizaciones de esa distribución.
  function lambdaFor(memory, averageGap) {
    const base = 1 - 1 / memory;
    return Math.pow(base, 1 / Math.max(1, averageGap));
  }

  // Cuenta de intentos dentro de la ventana reciente de la distribución.
  function recentCount(timestamps, currentStep, lambda) {
    const windowLength = Math.ceil(1 / Math.max(1e-9, 1 - lambda));
    return timestamps.filter((step) => currentStep - step < windowLength).length;
  }

  function seededRandom(seed) {
    let state = (Number(seed) || 1) >>> 0;
    return function random() {
      state += 0x6D2B79F5;
      let value = state;
      value = Math.imul(value ^ (value >>> 15), value | 1);
      value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
      return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
  }

  function chooseWeighted(items, weights, random) {
    const rng = random || Math.random;
    const total = weights.reduce((sum, weight) => sum + Math.max(0, weight), 0);
    if (!total) return items[Math.floor(rng() * items.length)];
    let cursor = rng() * total;
    for (let index = 0; index < items.length; index += 1) {
      cursor -= Math.max(0, weights[index]);
      if (cursor <= 0) return items[index];
    }
    return items[items.length - 1];
  }

  function pickNearBest(scored, random, tolerance) {
    if (!scored.length) return null;
    const max = Math.max(...scored.map((entry) => entry.score));
    const slack = tolerance == null ? 0.035 : tolerance;
    const candidates = scored.filter((entry) => entry.score >= max - slack);
    const weights = candidates.map((entry) => 1 / (1 + (entry.usage || 0)));
    return chooseWeighted(candidates, weights, random).question;
  }

  function normalizeScores(values) {
    const max = Math.max(...values, 0);
    return values.map((value) => (max > 1e-12 ? value / max : 0));
  }

  // Selección para el diagnóstico combinado A+C (nivel + categorías + errores),
  // agrupada por bloques pedagógicos con pesos según qué queda por decidir.
  function selectCombinedDiagnostic(available, state, counts, status, random) {
    if (!available.length) return null;
    if (!state.answered) {
      const starters = available.filter((question) => question.difficulty <= 1);
      const pool = starters.length ? starters : available;
      return pool[Math.floor((random || Math.random)() * pool.length)];
    }

    const globalNorm = normalizeScores(available.map((q) => expectedInformationGain(state.global, q)));
    const categoryNorm = normalizeScores(available.map((q) => expectedInformationGain(state.categories[q.category], q)));
    const errorNorm = normalizeScores(available.map((q) => (q.factor ? errorInformationGain(state.factors[q.factor], q) : 0)));
    const active = {
      global: status.globalDecided ? 0 : 1,
      categories: status.categoriesSampled ? 0.55 : 1,
      errors: status.errorsDecided ? 0 : 1,
    };
    const weightSum = active.global + active.categories + active.errors;
    Object.keys(active).forEach((key) => { active[key] /= weightSum || 1; });

    const scored = available.map((question, index) => {
      const categoryNeed = 1 / (1 + (counts.categories[question.category] || 0));
      const factorNeed = question.factor ? 1 / (1 + (counts.factors[question.factor] || 0)) : 0;
      const categoryUtility = 0.72 * categoryNorm[index] + 0.28 * categoryNeed;
      const errorUtility = 0.72 * errorNorm[index] + 0.28 * factorNeed;
      return {
        question,
        score: active.global * globalNorm[index]
          + active.categories * categoryUtility
          + active.errors * errorUtility,
        usage: state.usage?.[question.id] || 0,
      };
    });
    return pickNearBest(scored, random, 0.025);
  }

  // Selección para el diagnóstico multifactorial de prerrequisitos (perfil C):
  // prioriza factores con menos evidencia y, entre ellos, la mayor ganancia.
  function selectMultifactor(available, state, counts, random) {
    if (!available.length) return null;
    const undecidedFactors = Object.keys(state.factors).filter((id) => !state.decided || !state.decided[id]);
    const targetFactors = undecidedFactors.length ? undecidedFactors : Object.keys(state.factors);
    // Prioriza los factores con menos muestra.
    const minCount = Math.min(...targetFactors.map((id) => counts.factors[id] || 0));
    const needFactors = new Set(targetFactors.filter((id) => (counts.factors[id] || 0) <= minCount + 0));

    const scored = available.map((question) => {
      const gain = question.factor ? errorInformationGain(state.factors[question.factor], question) : 0;
      const priority = needFactors.has(question.factor) ? 1 : 0.35;
      return {
        question,
        score: gain * priority,
        usage: state.usage?.[question.id] || 0,
      };
    });
    return pickNearBest(scored, random, 0.02);
  }

  function shuffleQuestion(question, random) {
    const rng = random || Math.random;
    const indexed = question.options.map((html, oldIndex) => ({ html, oldIndex }));
    for (let index = indexed.length - 1; index > 0; index -= 1) {
      const swap = Math.floor(rng() * (index + 1));
      [indexed[index], indexed[swap]] = [indexed[swap], indexed[index]];
    }
    const copy = Object.assign({}, question, { options: indexed.map((entry) => entry.html) });
    copy.correct = indexed.findIndex((entry) => entry.oldIndex === question.correct);
    copy.trap = question.trap == null ? null : indexed.findIndex((entry) => entry.oldIndex === question.trap);
    return copy;
  }

  // Ajuste del patrón individual (person-fit l_z) bajo la hipótesis de nivel dada.
  function personFit(history, levelIndex) {
    let observed = 0;
    let expected = 0;
    let variance = 0;
    let count = 0;
    const theta = LEVELS[levelIndex].theta;
    history.forEach((entry) => {
      if (entry.hinted || entry.reused || typeof entry.correct !== 'boolean' || !entry.question) return;
      if (entry.question.optionCount == null && !entry.question.options) return;
      const probability = probabilityCorrect(theta, entry.question);
      const failure = 1 - probability;
      const logit = Math.log(probability) - Math.log(failure);
      observed += entry.correct ? Math.log(probability) : Math.log(failure);
      expected += probability * Math.log(probability) + failure * Math.log(failure);
      variance += probability * failure * logit * logit;
      count += 1;
    });
    if (count < 6 || variance < 1e-9) return null;
    const lz = (observed - expected) / Math.sqrt(variance);
    return { lz, count, atypical: lz < -2 };
  }

  // Estado de un factor binario: sin evidencia / ausente / presente / indeterminado.
  function errorState(distribution, evidenceCount) {
    if (evidenceCount < 2) return 'sin_evidencia';
    const probability = distribution[1];
    if (probability >= 0.7) return 'presente';
    if (probability <= 0.3) return 'ausente';
    return 'indeterminado';
  }

  return {
    A_EF,
    DIFFICULTIES,
    ERROR_PRIOR,
    LEVELS,
    MASTERY_CAP,
    UNIFORM_LEVEL_PRIOR,
    attenuate,
    chooseWeighted,
    clamp,
    difficultyFor,
    entropy,
    errorInformationGain,
    errorOptionLikelihoods,
    errorState,
    expectedInformationGain,
    expectedTheta,
    lambdaFor,
    likelihoodFromScore,
    mapIndex,
    normalize,
    normalizeScores,
    optionCountOf,
    personFit,
    pickNearBest,
    probabilityCorrect,
    recentCount,
    seededRandom,
    selectCombinedDiagnostic,
    selectMultifactor,
    shuffleQuestion,
    updateError,
    updateOrdinal,
  };
});
