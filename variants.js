(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.BayesVariants = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  function randint(random, min, max) {
    return min + Math.floor(random() * (max - min + 1));
  }

  function pick(random, values) {
    return values[Math.floor(random() * values.length)];
  }

  // Extrae `count` elementos distintos de `values`.
  function pickMany(random, values, count) {
    const pool = values.slice();
    const chosen = [];
    for (let index = 0; index < count && pool.length; index += 1) {
      chosen.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
    }
    return chosen;
  }

  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b) {
      const rest = a % b;
      a = b;
      b = rest;
    }
    return a || 1;
  }

  function round(value, places) {
    const factor = Math.pow(10, places == null ? 4 : places);
    return Math.round(value * factor) / factor;
  }

  // Número en prosa con coma decimal (es-ES). Recorta ceros finales.
  function num(value, places) {
    const rounded = round(value, places == null ? 4 : places);
    let text = String(rounded);
    if (text.indexOf('.') >= 0) text = text.replace(/0+$/, '').replace(/\.$/, '');
    return text.replace('.', ',');
  }

  // Número seguro para KaTeX: la coma decimal se agrupa con {,} para el
  // espaciado correcto (si no, KaTeX la trata como separador de listas).
  function numTex(value, places) {
    return num(value, places).replace(',', '{,}');
  }

  // Porcentaje entero o con un decimal.
  function pct(value, places) {
    return num(value * 100, places == null ? 1 : places);
  }

  function pctTex(value, places) {
    return `${numTex(value * 100, places == null ? 1 : places)}\\,\\%`;
  }

  function fracTex(numerator, denominator) {
    if (String(denominator) === '1') return String(numerator);
    return `\\frac{${numerator}}{${denominator}}`;
  }

  // Envuelve una expresión en los delimitadores LaTeX que renderiza KaTeX.
  function m(expression) {
    return `\\(${expression}\\)`;
  }

  // Fracción irreducible {n, d} a partir de un numerador y denominador enteros.
  function reduceFraction(numerator, denominator) {
    const divisor = gcd(numerator, denominator);
    return { n: numerator / divisor, d: denominator / divisor };
  }

  // Posterior de Bayes con una hipótesis binaria H / no H a partir de:
  // prior p = P(H), sensibilidad tpr = P(E|H), tasa de falsos positivos fpr = P(E|no H).
  function bayesPosterior(prior, tpr, fpr) {
    const joint = prior * tpr;
    const total = joint + (1 - prior) * fpr;
    return total > 0 ? joint / total : 0;
  }

  // Probabilidad total P(E) = P(H)·P(E|H) + P(no H)·P(E|no H).
  function totalProbability(prior, tpr, fpr) {
    return prior * tpr + (1 - prior) * fpr;
  }

  return {
    bayesPosterior,
    fracTex,
    gcd,
    m,
    num,
    numTex,
    pct,
    pctTex,
    pick,
    pickMany,
    randint,
    reduceFraction,
    round,
    totalProbability,
  };
});
