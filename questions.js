(function (root, factory) {
  let variants = root.BayesVariants;
  if (typeof module === 'object' && module.exports) {
    variants = require('./variants.js');
    module.exports = factory(variants);
  } else {
    root.BayesBank = factory(variants);
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (V) {
  'use strict';

  const { pick, randint, round } = V;

  // ---------------------------------------------------------------------------
  // Metadatos (los nombres visibles viven en i18n). Solo ids, orden y semántica.
  // ---------------------------------------------------------------------------

  // Fase 1 · Conocimientos previos (perfil C multifactorial). Cada factor es una
  // CARENCIA de un prerrequisito: presente = le falta esa base para Bayes.
  const PREREQUISITES = ['fracciones', 'prob_simple', 'complementario', 'condicionada', 'prob_total'];

  // Fase 2 y 3 · Teorema de Bayes. Categorías ordinales (nivel por categoría).
  const CATEGORIES = ['representacion', 'probabilidad_total', 'formula_bayes', 'interpretacion'];

  // Factores de error conceptuales del teorema de Bayes (pueden coexistir).
  const ERROR_FACTORS = ['invierte_condicional', 'olvida_base', 'denominador_incompleto', 'suma_ramas'];

  // Coloca los valores en las posiciones fijas de opción (correct/trap fijos por
  // plantilla). El resto de posiciones se rellena con los distractores en orden.
  function place(count, correctIdx, correctVal, trapIdx, trapVal, extras) {
    const arr = new Array(count).fill(null);
    arr[correctIdx] = correctVal;
    if (trapIdx != null) arr[trapIdx] = trapVal;
    let k = 0;
    for (let i = 0; i < count; i += 1) {
      if (arr[i] == null) arr[i] = extras[k++];
    }
    return arr;
  }

  const pctStr = (x) => `${V.pct(x)} %`;      // "3,2 %"
  const countStr = (x) => String(x);

  // Garantiza que las probabilidades sean distintas tal como se muestran
  // finalmente (0,1 %), sin mover nunca la correcta.
  function distinctProbs(values, keepIdx) {
    const out = values.slice();
    const used = new Set();
    const order = [keepIdx].concat(out.map((_, i) => i).filter((i) => i !== keepIdx));
    order.forEach((i) => {
      const base = round(Math.min(0.999, Math.max(0.001, out[i])), 4);
      let x = base;
      let step = 0;
      while (used.has(pctStr(x))) {
        step += 1;
        const magnitude = Math.ceil(step / 2) * 0.011;
        const delta = (step % 2 ? 1 : -1) * magnitude;
        x = round(Math.min(0.999, Math.max(0.001, base + delta)), 4);
      }
      used.add(pctStr(x));
      out[i] = x;
    });
    return out;
  }

  // Construye opciones en porcentaje distintas entre sí a partir de valores crudos.
  function pctOpts(count, correctIdx, correctVal, trapIdx, trapVal, extras) {
    const vals = place(count, correctIdx, correctVal, trapIdx, trapVal, extras);
    return distinctProbs(vals, correctIdx).map(pctStr);
  }

  // ---------------------------------------------------------------------------
  // Generador de escenarios de Bayes con números "amables".
  // pr = P(H) base, se = P(E|H) sensibilidad, fp = P(E|¬H) falsos positivos.
  // ---------------------------------------------------------------------------
  function bayesScenario(random, level) {
    const priors = level === 'low' ? [0.01, 0.02, 0.04, 0.05] : [0.02, 0.05, 0.1, 0.2, 0.25];
    const sens = [0.8, 0.9, 0.95, 0.98];
    const fps = [0.02, 0.05, 0.08, 0.1];
    const pr = pick(random, priors);
    const se = pick(random, sens);
    let fp = pick(random, fps);
    if (fp >= se) fp = 0.05;
    return { pr, se, fp };
  }

  // ===========================================================================
  // BANCO DE PRERREQUISITOS (fase 1) · perfil C
  // ===========================================================================
  const PREREQ_TEMPLATES = [
    // --- Fracciones y porcentajes ---
    {
      id: 'pf01', phase: 'prereq', factor: 'fracciones', difficulty: 0,
      optionCount: 4, correct: 0, trap: 2,
      params(random) {
        // Excluye 50 % y N=100 para que los cuatro valores nunca colisionen.
        const pctA = pick(random, [10, 20, 25, 40, 60, 75]);
        const N = pick(random, [20, 40, 60, 80, 120, 200]);
        return { pctA, N };
      },
      solve(p) {
        const answer = round(p.N * p.pctA / 100, 2);
        const options = place(4, 0, countStr(answer), 2, countStr(p.pctA), [
          countStr(round(2 * answer, 2)),   // duplica: multiplica por el % dos veces
          countStr(p.N - answer),           // toma el resto en vez de la parte
        ]);
        return { answer, options };
      },
      check(p, v) { return [v.answer, p.N * p.pctA / 100]; },
    },
    {
      id: 'pf02', phase: 'prereq', factor: 'fracciones', difficulty: 2,
      optionCount: 4, correct: 1, trap: 0,
      params(random) {
        const table = [[1, 4], [3, 4], [1, 5], [2, 5], [1, 2], [3, 10], [7, 10], [1, 10]];
        const [a, b] = pick(random, table);
        return { a, b };
      },
      solve(p) {
        const answer = round(p.a / p.b * 100, 1);
        // Error típico: leer a/b como "a coma b" o concatenar cifras.
        const trap = Number(`${p.a}${p.b}`);
        const options = place(4, 1, `${V.num(answer)} %`, 0, `${trap} %`, [
          `${V.num(round(p.b / p.a * 100, 1))} %`,
          `${V.num(round(p.a / p.b, 2))} %`,
        ]);
        return { answer, options };
      },
      check(p, v) { return [v.answer, p.a / p.b * 100]; },
    },
    {
      id: 'pf03', phase: 'prereq', factor: 'fracciones', difficulty: 1,
      optionCount: 4, correct: 2, trap: 1,
      params(random) {
        const den = pick(random, [4, 5, 8, 10, 20]);
        let num1;
        do { num1 = randint(random, 1, den - 2); } while (num1 === den - num1); // evita rojo == no rojo
        return { den, num1 };
      },
      solve(p) {
        // Fracción del resto: si num1/den cumplen algo, ¿qué fracción no?
        const rest = p.den - p.num1;
        const answer = `\\(${V.fracTex(rest, p.den)}\\)`;
        const options = place(4, 2, answer, 1, `\\(${V.fracTex(p.num1, p.den)}\\)`, [
          `\\(${V.fracTex(rest, p.num1)}\\)`,
          `\\(${V.fracTex(p.den, rest)}\\)`,
        ]);
        return { answer, rest, options };
      },
      check(p, v) { return [v.rest, p.den - p.num1]; },
    },

    // --- Probabilidad simple (Laplace) ---
    {
      id: 'ps01', phase: 'prereq', factor: 'prob_simple', difficulty: 0,
      optionCount: 4, correct: 1, trap: 3,
      params(random) {
        let a; let b;
        do { a = randint(random, 2, 6); b = randint(random, 2, 6); } while (a === b);
        return { a, b };
      },
      solve(p) {
        const total = p.a + p.b;
        const answer = round(p.a / total, 4);
        const trap = round(p.a / p.b > 1 ? 1 : p.a / p.b, 4);   // favorables/desfavorables
        const options = pctOpts(4, 1, answer, 3, trap, [
          round(p.b / total, 4),
          round(1 / total, 4),
        ]);
        return { answer, total, options };
      },
      check(p, v) { return [v.answer, p.a / (p.a + p.b)]; },
    },
    {
      id: 'ps02', phase: 'prereq', factor: 'prob_simple', difficulty: 2,
      optionCount: 4, correct: 2, trap: 0,
      // Ítem conceptual: qué valor NO puede ser una probabilidad. Opciones en i18n.
      params(random) {
        const valid = round(pick(random, [0.2, 0.35, 0.6, 0.85, 0.95]), 2);
        const impossible = round(pick(random, [1.2, 1.5, 1.8]), 1);
        return { valid, impossible };
      },
      solve(p) { return { answer: p.impossible, options: null }; },
      check() { return null; },
    },

    // --- Complementario y suma de probabilidades ---
    {
      id: 'pc01', phase: 'prereq', factor: 'complementario', difficulty: 0,
      optionCount: 4, correct: 0, trap: 2,
      params(random) {
        const pa = round(pick(random, [0.1, 0.15, 0.2, 0.3, 0.4, 0.6, 0.7]), 2);
        return { pa };
      },
      solve(p) {
        const answer = round(1 - p.pa, 2);
        const options = pctOpts(4, 0, answer, 2, p.pa, [
          round(1 + p.pa, 2),
          round(Math.abs(0.5 - p.pa), 2),
        ]);
        return { answer, options };
      },
      check(p, v) { return [v.answer, 1 - p.pa]; },
    },
    {
      id: 'pc02', phase: 'prereq', factor: 'complementario', difficulty: 2,
      optionCount: 4, correct: 1, trap: 3,
      params(random) {
        let a; let b;
        do {
          a = round(pick(random, [0.1, 0.2, 0.25, 0.3, 0.35]), 2);
          b = round(pick(random, [0.1, 0.2, 0.25, 0.3, 0.4]), 2);
        } while (a + b >= 0.95);
        return { a, b };
      },
      solve(p) {
        // Tres sucesos exhaustivos y excluyentes; falta el tercero.
        const answer = round(1 - p.a - p.b, 2);
        const options = pctOpts(4, 1, answer, 3, round(p.a + p.b, 2), [
          round(1 - p.a, 2),
          round(p.a + p.b + answer, 2),
        ]);
        return { answer, options };
      },
      check(p, v) { return [v.answer, 1 - p.a - p.b]; },
    },

    // --- Probabilidad condicionada (concepto) ---
    {
      id: 'cd01', phase: 'prereq', factor: 'condicionada', difficulty: 1,
      optionCount: 4, correct: 2, trap: 0,
      params(random) {
        const ab = randint(random, 8, 20);       // A y B
        const bNoa = randint(random, 6, 20);      // no A y B
        const total = randint(random, 60, 100);
        return { ab, bNoa, total };
      },
      solve(p) {
        const nb = p.ab + p.bNoa;
        const answer = round(p.ab / nb, 4);              // P(A|B) = n(A∩B)/n(B)
        const trap = round(p.ab / p.total, 4);           // confunde con P(A∩B)
        const options = pctOpts(4, 2, answer, 0, trap, [
          round(p.bNoa / nb, 4),
          round(nb / p.total, 4),
        ]);
        return { answer, nb, options };
      },
      check(p, v) { return [v.answer, p.ab / (p.ab + p.bNoa)]; },
    },
    {
      id: 'cd02', phase: 'prereq', factor: 'condicionada', difficulty: 3,
      optionCount: 4, correct: 0, trap: 1,
      params(random) {
        const ab = randint(random, 10, 24);
        const aNob = randint(random, 6, 20);
        const bNoa = randint(random, 6, 20);
        return { ab, aNob, bNoa };
      },
      solve(p) {
        const na = p.ab + p.aNob;
        const nb = p.ab + p.bNoa;
        const answer = round(p.ab / na, 4);      // P(B|A)
        const trap = round(p.ab / nb, 4);        // invierte: da P(A|B)
        const options = pctOpts(4, 0, answer, 1, trap, [
          round(p.aNob / na, 4),
          round(p.ab / (na + p.bNoa), 4),
        ]);
        return { answer, na, nb, options };
      },
      check(p, v) { return [v.answer, p.ab / (p.ab + p.aNob)]; },
    },

    // --- Probabilidad total (árbol / tabla) ---
    {
      id: 'pt01', phase: 'prereq', factor: 'prob_total', difficulty: 2,
      optionCount: 4, correct: 1, trap: 0,
      params(random) {
        const w1 = round(pick(random, [0.5, 0.6, 0.7, 0.4, 0.3]), 2);
        const c1 = round(pick(random, [0.02, 0.03, 0.05, 0.04]), 2);
        const c2 = round(pick(random, [0.06, 0.08, 0.1, 0.05]), 2);
        return { w1, c1, c2 };
      },
      solve(p) {
        const w2 = round(1 - p.w1, 2);
        const answer = round(p.w1 * p.c1 + w2 * p.c2, 4);   // probabilidad total
        const trap = round(p.c1 + p.c2, 4);                 // suma sin ponderar
        const options = pctOpts(4, 1, answer, 0, trap, [
          round((p.c1 + p.c2) / 2, 4),
          round(p.w1 * p.c1, 4),
        ]);
        return { answer, w2, options };
      },
      check(p, v) { return [v.answer, p.w1 * p.c1 + (1 - p.w1) * p.c2]; },
    },
    {
      id: 'pt02', phase: 'prereq', factor: 'prob_total', difficulty: 3,
      optionCount: 4, correct: 2, trap: 1,
      params(random) {
        const ae = randint(random, 10, 30);
        const be = randint(random, 10, 30);
        const aNe = randint(random, 20, 40);
        const bNe = randint(random, 20, 40);
        return { ae, be, aNe, bNe };
      },
      solve(p) {
        const total = p.ae + p.be + p.aNe + p.bNe;
        const ne = p.ae + p.be;                       // total con E (marginal)
        const answer = round(ne / total, 4);
        const trap = round(p.ae / total, 4);          // solo una rama
        const options = pctOpts(4, 2, answer, 1, trap, [
          round((p.ae + p.aNe) / total, 4),
          round(ne / (ne + 1) * 0.5, 4),
        ]);
        return { answer, total, ne, options };
      },
      check(p, v) { return [v.answer, (p.ae + p.be) / (p.ae + p.be + p.aNe + p.bNe)]; },
    },

    // --- Plantillas hermanas para reforzar la separabilidad de cada factor ---
    {
      id: 'ps03', phase: 'prereq', factor: 'prob_simple', difficulty: 1,
      optionCount: 4, correct: 2, trap: 0,
      params(random) { return { k: pick(random, [1, 2, 3, 4]) }; },
      solve(p) {
        const answer = round(p.k / 6, 4);                 // k caras favorables de 6
        const trap = round(p.k / (6 - p.k), 4);           // favorables / desfavorables
        const options = pctOpts(4, 2, answer, 0, trap, [
          round((6 - p.k) / 6, 4),
          round(1 / 6, 4),
        ]);
        return { answer, options };
      },
      check(p, v) { return [v.answer, p.k / 6]; },
    },
    {
      id: 'pc03', phase: 'prereq', factor: 'complementario', difficulty: 1,
      optionCount: 4, correct: 1, trap: 2,
      params(random) { return { x: round(pick(random, [0.15, 0.25, 0.35, 0.55, 0.65, 0.8]), 2) }; },
      solve(p) {
        const answer = round(1 - p.x, 2);
        const options = pctOpts(4, 1, answer, 2, p.x, [
          round(Math.min(0.99, 1 + p.x), 4),
          round(Math.abs(0.5 - p.x), 4),
        ]);
        return { answer, options };
      },
      check(p, v) { return [v.answer, 1 - p.x]; },
    },
    {
      id: 'cd03', phase: 'prereq', factor: 'condicionada', difficulty: 2,
      optionCount: 4, correct: 0, trap: 2,
      params(random) {
        const total = randint(random, 60, 120);
        const nb = randint(random, 25, 45);              // estudian idiomas
        const ab = randint(random, 8, nb - 5);           // además tocan instrumento
        return { total, nb, ab };
      },
      solve(p) {
        const answer = round(p.ab / p.nb, 4);            // P(instrumento | idiomas)
        const trap = round(p.ab / p.total, 4);           // confunde con la conjunta
        const options = pctOpts(4, 0, answer, 2, trap, [
          round((p.nb - p.ab) / p.nb, 4),
          round(p.nb / p.total, 4),
        ]);
        return { answer, options };
      },
      check(p, v) { return [v.answer, p.ab / p.nb]; },
    },
    {
      id: 'pt03p', phase: 'prereq', factor: 'prob_total', difficulty: 2,
      optionCount: 4, correct: 2, trap: 0,
      params(random) {
        const w1 = round(pick(random, [0.4, 0.5, 0.6, 0.7]), 2);
        const c1 = round(pick(random, [0.1, 0.2, 0.3]), 2);
        const c2 = round(pick(random, [0.5, 0.6, 0.7, 0.8]), 2);
        return { w1, c1, c2 };
      },
      solve(p) {
        const w2 = round(1 - p.w1, 2);
        const answer = round(p.w1 * p.c1 + w2 * p.c2, 4);
        const trap = round(p.c1 + p.c2, 4);              // suma sin ponderar
        const options = pctOpts(4, 2, answer, 0, trap, [
          round((p.c1 + p.c2) / 2, 4),
          round(p.w1 * p.c1, 4),
        ]);
        return { answer, w2, options };
      },
      check(p, v) { return [v.answer, p.w1 * p.c1 + (1 - p.w1) * p.c2]; },
    },
  ];

  // ===========================================================================
  // BANCO DEL TEOREMA DE BAYES (fases 2 y 3) · perfil A+C
  // ===========================================================================
  const BAYES_TEMPLATES = [
    // --- Representación: organizar datos en árbol / tabla ---
    {
      id: 'rp01', phase: 'bayes', category: 'representacion', difficulty: 0,
      factor: 'suma_ramas', optionCount: 4, correct: 1, trap: 0,
      params(random) { return bayesScenario(random, 'high'); },
      solve(p) {
        const joint = round(p.pr * p.se, 4);            // P(H ∩ E) = P(H)·P(E|H)
        const trap = round(p.pr + p.se, 4);             // suma en vez de producto
        const options = pctOpts(4, 1, joint, 0, trap, [
          round(p.se, 4),
          round(p.pr, 4),
        ]);
        return { answer: joint, options };
      },
      check(p, v) { return [v.answer, p.pr * p.se]; },
    },
    {
      id: 'rp02', phase: 'bayes', category: 'representacion', difficulty: 1,
      factor: 'suma_ramas', optionCount: 4, correct: 2, trap: 0,
      params(random) { return bayesScenario(random, 'high'); },
      solve(p) {
        const jointBad = round(p.pr * (1 - p.se), 4);   // P(H ∩ no E)
        const trap = round(p.pr + (1 - p.se), 4);
        const options = pctOpts(4, 2, jointBad, 0, trap, [
          round(1 - p.se, 4),
          round(p.pr * p.se, 4),
        ]);
        return { answer: jointBad, options };
      },
      check(p, v) { return [v.answer, p.pr * (1 - p.se)]; },
    },
    {
      id: 'rp03', phase: 'bayes', category: 'representacion', difficulty: 3,
      factor: 'invierte_condicional', optionCount: 4, correct: 0, trap: 1,
      params(random) {
        const total = pick(random, [200, 400, 500, 1000]);
        const he = randint(random, 10, 40);           // H y E
        const hNe = randint(random, 5, 30);           // H y no E
        const nhe = randint(random, 20, 80);          // no H y E
        return { total, he, hNe, nhe };
      },
      solve(p) {
        const nh = p.he + p.hNe;
        const ne = p.he + p.nhe;
        const answer = round(p.he / ne, 4);           // P(H|E) desde la tabla
        const trap = round(p.he / nh, 4);             // invierte: da P(E|H)
        const options = pctOpts(4, 0, answer, 1, trap, [
          round(p.he / p.total, 4),
          round(ne / p.total, 4),
        ]);
        return { answer, nh, ne, options };
      },
      check(p, v) { return [v.answer, p.he / (p.he + p.nhe)]; },
    },
    {
      id: 'rp04', phase: 'bayes', category: 'representacion', difficulty: 4,
      factor: 'suma_ramas', optionCount: 4, correct: 3, trap: 2,
      params(random) { return bayesScenario(random, 'high'); },
      solve(p) {
        // Rama compuesta: P(no H ∩ E) = P(no H)·P(E|no H).
        const joint = round((1 - p.pr) * p.fp, 4);
        const trap = round((1 - p.pr) + p.fp, 4);
        const options = pctOpts(4, 3, joint, 2, trap, [
          round(p.fp, 4),
          round(p.pr * p.se, 4),
        ]);
        return { answer: joint, options };
      },
      check(p, v) { return [v.answer, (1 - p.pr) * p.fp]; },
    },
    {
      id: 'rp05', phase: 'bayes', category: 'representacion', difficulty: 2,
      factor: 'suma_ramas', optionCount: 4, correct: 0, trap: 3,
      params(random) {
        const w1 = round(pick(random, [0.55, 0.6, 0.65, 0.7]), 2);
        const c1 = round(pick(random, [0.02, 0.03, 0.04]), 2);
        const c2 = round(pick(random, [0.08, 0.1, 0.12, 0.15]), 2);
        return { w1, c1, c2 };
      },
      solve(p) {
        const w2 = round(1 - p.w1, 2);
        const joint = round(w2 * p.c2, 4);       // P(B ∩ defectuosa)
        const trap = round(w2 + p.c2, 4);        // suma en vez de multiplicar la rama
        const options = pctOpts(4, 0, joint, 3, trap, [
          round(p.c2, 4),
          round(p.w1 * p.c1, 4),
        ]);
        return { answer: joint, w2, options };
      },
      check(p, v) { return [v.answer, (1 - p.w1) * p.c2]; },
    },

    // --- Teorema de la probabilidad total (el denominador de Bayes) ---
    {
      id: 'tp01', phase: 'bayes', category: 'probabilidad_total', difficulty: 1,
      factor: 'denominador_incompleto', optionCount: 4, correct: 2, trap: 0,
      params(random) { return bayesScenario(random, 'high'); },
      solve(p) {
        const total = round(p.pr * p.se + (1 - p.pr) * p.fp, 4);   // P(E)
        const trap = round(p.pr * p.se, 4);                        // solo la rama de H
        const options = pctOpts(4, 2, total, 0, trap, [
          round((1 - p.pr) * p.fp, 4),
          round(p.se, 4),
        ]);
        return { answer: total, options };
      },
      check(p, v) { return [v.answer, p.pr * p.se + (1 - p.pr) * p.fp]; },
    },
    {
      id: 'tp02', phase: 'bayes', category: 'probabilidad_total', difficulty: 3,
      factor: 'suma_ramas', optionCount: 4, correct: 1, trap: 0,
      params(random) { return bayesScenario(random, 'high'); },
      solve(p) {
        const total = round(p.pr * p.se + (1 - p.pr) * p.fp, 4);
        const trap = round(p.se + p.fp, 4);            // suma verosimilitudes sin ponderar
        const options = pctOpts(4, 1, total, 0, trap, [
          round((p.se + p.fp) / 2, 4),
          round(p.pr * p.se, 4),
        ]);
        return { answer: total, options };
      },
      check(p, v) { return [v.answer, p.pr * p.se + (1 - p.pr) * p.fp]; },
    },
    {
      id: 'tp03', phase: 'bayes', category: 'probabilidad_total', difficulty: 0,
      factor: 'denominador_incompleto', optionCount: 4, correct: 0, trap: 2,
      params(random) {
        const w1 = round(pick(random, [0.3, 0.4, 0.5, 0.6, 0.7]), 2);
        const c1 = round(pick(random, [0.1, 0.2, 0.3]), 2);
        const c2 = round(pick(random, [0.4, 0.5, 0.6]), 2);
        return { w1, c1, c2 };
      },
      solve(p) {
        const w2 = round(1 - p.w1, 2);
        const total = round(p.w1 * p.c1 + w2 * p.c2, 4);
        const trap = round(p.w1 * p.c1, 4);
        const options = pctOpts(4, 0, total, 2, trap, [
          round(w2 * p.c2, 4),
          round(p.c1 + p.c2, 4),
        ]);
        return { answer: total, w2, options };
      },
      check(p, v) { return [v.answer, p.w1 * p.c1 + (1 - p.w1) * p.c2]; },
    },
    {
      id: 'tp04', phase: 'bayes', category: 'probabilidad_total', difficulty: 4,
      factor: 'denominador_incompleto', optionCount: 4, correct: 3, trap: 1,
      params(random) { return bayesScenario(random, 'low'); },
      solve(p) {
        const total = round(p.pr * p.se + (1 - p.pr) * p.fp, 4);
        const trap = round(p.pr * p.se, 4);
        const options = pctOpts(4, 3, total, 1, trap, [
          round((1 - p.pr) * p.fp, 4),
          round(p.fp, 4),
        ]);
        return { answer: total, options };
      },
      check(p, v) { return [v.answer, p.pr * p.se + (1 - p.pr) * p.fp]; },
    },
    {
      id: 'tp05', phase: 'bayes', category: 'probabilidad_total', difficulty: 2,
      factor: 'denominador_incompleto', optionCount: 4, correct: 1, trap: 2,
      params(random) {
        const w1 = round(pick(random, [0.3, 0.4, 0.5]), 2);
        const w2 = round(pick(random, [0.2, 0.3]), 2);
        const c1 = round(pick(random, [0.01, 0.02, 0.03]), 2);
        const c2 = round(pick(random, [0.04, 0.05, 0.06]), 2);
        const c3 = round(pick(random, [0.08, 0.1, 0.12]), 2);
        return { w1, w2, c1, c2, c3 };
      },
      solve(p) {
        const w3 = round(1 - p.w1 - p.w2, 2);
        const total = round(p.w1 * p.c1 + p.w2 * p.c2 + w3 * p.c3, 4);
        const trap = round(p.w1 * p.c1, 4);      // se queda con una sola rama
        // c3 como distractor (tomar la peor tasa como global) queda siempre
        // ≥ 1,9 puntos por encima del total ponderado; la media sin ponderar
        // podía caer pegada a la respuesta con pesos casi uniformes.
        const options = pctOpts(4, 1, total, 2, trap, [
          round(p.c3, 4),
          round(w3 * p.c3, 4),
        ]);
        return { answer: total, w3, options };
      },
      check(p, v) { return [v.answer, p.w1 * p.c1 + p.w2 * p.c2 + (1 - p.w1 - p.w2) * p.c3]; },
    },

    // --- Fórmula de Bayes: P(H|E) ---
    {
      id: 'bf01', phase: 'bayes', category: 'formula_bayes', difficulty: 1,
      factor: 'olvida_base', optionCount: 4, correct: 0, trap: 1,
      params(random) { return bayesScenario(random, 'high'); },
      solve(p) {
        const post = round(V.bayesPosterior(p.pr, p.se, p.fp), 4);
        const trap = round(p.se, 4);                   // ignora la base: responde la sensibilidad
        const options = pctOpts(4, 0, post, 1, trap, [
          round(p.pr, 4),
          round(p.pr * p.se, 4),
        ]);
        return { answer: post, options };
      },
      check(p, v) { return [v.answer, V.bayesPosterior(p.pr, p.se, p.fp)]; },
    },
    {
      id: 'bf02', phase: 'bayes', category: 'formula_bayes', difficulty: 3,
      factor: 'denominador_incompleto', optionCount: 4, correct: 2, trap: 0,
      params(random) { return bayesScenario(random, 'high'); },
      solve(p) {
        const post = round(V.bayesPosterior(p.pr, p.se, p.fp), 4);
        const num = round(p.pr * p.se, 4);
        // Denominador incompleto: usa P(E)=P(H)·P(E|H) → posterior = 1 (o el numerador crudo).
        const trap = num;
        const options = pctOpts(4, 2, post, 0, trap, [
          round(p.se, 4),
          round(V.totalProbability(p.pr, p.se, p.fp), 4),
        ]);
        return { answer: post, num, options };
      },
      check(p, v) { return [v.answer, V.bayesPosterior(p.pr, p.se, p.fp)]; },
    },
    {
      id: 'bf03', phase: 'bayes', category: 'formula_bayes', difficulty: 4,
      factor: 'invierte_condicional', optionCount: 4, correct: 1, trap: 3,
      params(random) { return bayesScenario(random, 'low'); },
      solve(p) {
        const post = round(V.bayesPosterior(p.pr, p.se, p.fp), 4);
        const trap = round(p.se, 4);                   // confunde P(H|E) con P(E|H)
        const options = pctOpts(4, 1, post, 3, trap, [
          round(p.pr, 4),
          round(1 - p.fp, 4),
        ]);
        return { answer: post, options };
      },
      check(p, v) { return [v.answer, V.bayesPosterior(p.pr, p.se, p.fp)]; },
    },
    {
      id: 'bf04', phase: 'bayes', category: 'formula_bayes', difficulty: 0,
      factor: 'olvida_base', optionCount: 4, correct: 3, trap: 0,
      params(random) {
        // Versión con frecuencias naturales (más accesible).
        // Se eligen combinaciones que producen cantidades enteras: no tendría
        // sentido redondear personas antes de aplicar el teorema de Bayes.
        let total; let ill; let se; let fp;
        do {
          total = pick(random, [1000, 2000, 500]);
          ill = pick(random, [10, 20, 40, 50]);
          se = pick(random, [0.9, 0.95, 0.8]);
          fp = pick(random, [0.05, 0.1, 0.08]);
        } while (!Number.isInteger(ill * se) || !Number.isInteger((total - ill) * fp));
        return { total, ill, se, fp };
      },
      solve(p) {
        const truePos = p.ill * p.se;
        const falsePos = (p.total - p.ill) * p.fp;
        const post = round(truePos / (truePos + falsePos), 4);
        const trap = round(p.se, 4);
        const options = pctOpts(4, 3, post, 0, trap, [
          round(p.ill / p.total, 4),
          round(truePos / p.total, 4),
        ]);
        return { answer: post, truePos, falsePos, options };
      },
      check(p, v) {
        return [v.answer, (p.ill * p.se) / (p.ill * p.se + (p.total - p.ill) * p.fp)];
      },
    },
    {
      id: 'bf05', phase: 'bayes', category: 'formula_bayes', difficulty: 2,
      factor: 'invierte_condicional', optionCount: 4, correct: 2, trap: 1,
      params(random) {
        const w1 = round(pick(random, [0.3, 0.4, 0.5, 0.6]), 2);
        const c1 = round(pick(random, [0.1, 0.15, 0.2]), 2);
        const c2 = round(pick(random, [0.02, 0.04, 0.05]), 2);
        return { w1, c1, c2 };
      },
      solve(p) {
        const w2 = round(1 - p.w1, 2);
        const num = round(p.w1 * p.c1, 4);
        const total = round(p.w1 * p.c1 + w2 * p.c2, 4);
        const post = round(num / total, 4);      // P(A | defectuosa)
        const trap = round(p.c1, 4);             // invierte: responde P(defectuosa | A)
        const options = pctOpts(4, 2, post, 1, trap, [
          round(p.w1, 4),
          round(num, 4),
        ]);
        return { answer: post, w2, num, total, options };
      },
      check(p, v) { return [v.answer, (p.w1 * p.c1) / (p.w1 * p.c1 + (1 - p.w1) * p.c2)]; },
    },

    // --- Interpretación (algunos ítems conceptuales; opciones en i18n) ---
    {
      id: 'in01', phase: 'bayes', category: 'interpretacion', difficulty: 0,
      factor: 'olvida_base', optionCount: 4, correct: 1, trap: 0,
      // Conceptual: por qué un test muy fiable da posterior baja con enfermedad rara.
      params(random) { return bayesScenario(random, 'low'); },
      solve() { return { options: null }; },
      check() { return null; },
    },
    {
      id: 'in02', phase: 'bayes', category: 'interpretacion', difficulty: 2,
      factor: 'invierte_condicional', optionCount: 4, correct: 2, trap: 0,
      // Conceptual: distinguir "P(enfermo|positivo)" de "P(positivo|enfermo)".
      params(random) { return bayesScenario(random, 'low'); },
      solve() { return { options: null }; },
      check() { return null; },
    },
    {
      id: 'in03', phase: 'bayes', category: 'interpretacion', difficulty: 3,
      factor: 'olvida_base', optionCount: 4, correct: 0, trap: 1,
      // Cuantitativo con lectura: pese a un test fiable, el posterior queda bajo.
      params(random) { return bayesScenario(random, 'low'); },
      solve(p) {
        const post = round(V.bayesPosterior(p.pr, p.se, p.fp), 4);
        const trap = round(p.se, 4);                   // olvida la base: responde la sensibilidad
        const options = pctOpts(4, 0, post, 1, trap, [
          round(p.pr, 4),
          round(1 - p.fp, 4),
        ]);
        return { answer: post, options };
      },
      check(p, v) { return [v.answer, V.bayesPosterior(p.pr, p.se, p.fp)]; },
    },
    {
      id: 'in04', phase: 'bayes', category: 'interpretacion', difficulty: 4,
      factor: 'invierte_condicional', optionCount: 4, correct: 3, trap: 2,
      // Conceptual/aplicado: efecto de repetir el test (segunda evidencia).
      params(random) { return bayesScenario(random, 'low'); },
      solve(p) {
        // Posterior tras un segundo positivo independiente: prior se actualiza.
        const post1 = V.bayesPosterior(p.pr, p.se, p.fp);
        const post2 = round(V.bayesPosterior(post1, p.se, p.fp), 4);
        const trap = round(post1, 4);                  // cree que no cambia
        const options = pctOpts(4, 3, post2, 2, trap, [
          round(p.pr, 4),
          round(p.se, 4),
        ]);
        return { answer: post2, post1: round(post1, 4), options };
      },
      check(p, v) {
        const post1 = V.bayesPosterior(p.pr, p.se, p.fp);
        return [v.answer, V.bayesPosterior(post1, p.se, p.fp)];
      },
    },
    {
      id: 'in05', phase: 'bayes', category: 'interpretacion', difficulty: 1,
      factor: 'olvida_base', optionCount: 4, correct: 1, trap: 0,
      // Conceptual: el posterior depende de la probabilidad previa, no solo del test.
      params(random) { return bayesScenario(random, 'low'); },
      solve(p) {
        return { post: round(V.bayesPosterior(p.pr, p.se, p.fp), 4), options: null };
      },
      check() { return null; },
    },
  ];

  const ALL = PREREQ_TEMPLATES.concat(BAYES_TEMPLATES);

  // Instancia una plantilla con datos nuevos y compone el texto en el idioma dado.
  // `strings` es el paquete de textos del banco (i18n): strings[id](p, v, V).
  function instantiate(template, strings, random) {
    const p = template.params(random);
    const v = template.solve(p);
    const text = strings && strings[template.id] ? strings[template.id](p, v, V) : {};
    const options = v.options || text.options || [];
    return {
      id: template.id,
      phase: template.phase,
      category: template.category || null,
      factor: template.factor || null,
      difficulty: template.difficulty,
      optionCount: template.optionCount,
      correct: template.correct,
      trap: template.trap == null ? null : template.trap,
      prompt: text.prompt || '',
      hint: text.hint || '',
      explanation: text.explanation || '',
      options,
      variantKey: `${template.id}:${JSON.stringify(p)}`,
      params: p,
    };
  }

  return {
    PREREQUISITES,
    CATEGORIES,
    ERROR_FACTORS,
    PREREQ_TEMPLATES,
    BAYES_TEMPLATES,
    TEMPLATES: ALL,
    instantiate,
  };
});
