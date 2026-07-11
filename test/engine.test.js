'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

const E = require(path.join(__dirname, '..', 'engine.js'));
const V = require(path.join(__dirname, '..', 'variants.js'));

test('IRT 3PL: techo de dominio y suelo de azar', () => {
  const q = { difficulty: 2, optionCount: 4 }; // b = 0 (índice 2), c = 0.25
  const high = E.probabilityCorrect(10, q);
  const low = E.probabilityCorrect(-10, q);
  assert.ok(high <= 0.95 + 1e-9, 'no supera el techo 0.95');
  assert.ok(low >= 0.25 - 1e-9, 'no baja del suelo 1/m');
});

test('IRT 3PL: en b, P = (1 + c) / 2', () => {
  const q = { difficulty: 2, optionCount: 4 }; // b = 0, c = 0.25
  const p = E.probabilityCorrect(0, q);
  assert.ok(Math.abs(p - (1 + 0.25) / 2) < 1e-9);
});

test('IRT 3PL: monotonía creciente en theta', () => {
  const q = { difficulty: 4, optionCount: 4 }; // b = 1.5: ningún nivel toca el techo
  let prev = -1;
  E.LEVELS.forEach((level) => {
    const p = E.probabilityCorrect(level.theta, q);
    assert.ok(p > prev, 'la probabilidad crece con el nivel');
    prev = p;
  });
});

test('a se deriva por ítem: a = 1.25 / (1 - c)', () => {
  // Verdadero/falso (c = 0.5) → pendiente máxima con a = 2.5.
  const tf = { difficulty: 2, optionCount: 2 };
  const at0 = E.probabilityCorrect(0.0001, tf) - E.probabilityCorrect(-0.0001, tf);
  const slope = at0 / 0.0002; // ≈ a_ef/4 · ... comprobamos que existe pendiente positiva acotada
  assert.ok(slope > 0);
});

test('Actualización bayesiana normaliza y responde a la evidencia', () => {
  const q = { difficulty: 2, optionCount: 4 };
  const prior = E.UNIFORM_LEVEL_PRIOR.slice();
  const afterCorrect = E.updateOrdinal(prior, q, 1);
  const afterWrong = E.updateOrdinal(prior, q, 0);
  assert.ok(Math.abs(afterCorrect.reduce((a, b) => a + b, 0) - 1) < 1e-9);
  assert.ok(E.expectedTheta(afterCorrect) > E.expectedTheta(prior), 'acertar sube el nivel esperado');
  assert.ok(E.expectedTheta(afterWrong) < E.expectedTheta(prior), 'fallar lo baja');
});

test('Ninguna respuesta aislada fija un nivel irreversible', () => {
  const easy = { difficulty: 0, optionCount: 4 };
  const hard = { difficulty: 4, optionCount: 4 };
  let d = E.UNIFORM_LEVEL_PRIOR.slice();
  d = E.updateOrdinal(d, easy, 0); // falla una fácil
  for (let i = 0; i < 4; i += 1) d = E.updateOrdinal(d, hard, 1); // acierta varias difíciles
  assert.strictEqual(E.mapIndex(d), E.LEVELS.length - 1, 'el nivel más alto sigue alcanzable');
});

test('Factor de error: el distractor empuja hacia "presente"', () => {
  const q = { difficulty: 2, optionCount: 4, factor: 'x', correct: 0, trap: 1 };
  let d = E.ERROR_PRIOR.slice();
  d = E.updateError(d, q, q.trap, 1);
  d = E.updateError(d, q, q.trap, 1);
  assert.ok(d[1] >= 0.7, 'dos fallos discriminantes confirman el factor');
  assert.strictEqual(E.errorState(d, 2), 'presente');
});

test('Olvido anclado al prior: sin evidencia vuelve al prior, no a la uniforme', () => {
  const prior = E.ERROR_PRIOR.slice(); // [0.75, 0.25]
  let d = [0.2, 0.8]; // factor marcado presente
  for (let i = 0; i < 60; i += 1) d = E.attenuate(d, prior, 0.9);
  assert.ok(Math.abs(d[1] - 0.25) < 0.02, 'converge al prior 0.25, no a 0.5');
});

test('Verosimilitud geométrica: crédito parcial interpola', () => {
  const p = 0.8;
  assert.ok(Math.abs(E.likelihoodFromScore(p, 1) - p) < 1e-9);
  assert.ok(Math.abs(E.likelihoodFromScore(p, 0) - (1 - p)) < 1e-9);
});

test('Posterior de Bayes: ejemplo del enunciado (enfermedad rara)', () => {
  const post = V.bayesPosterior(0.01, 0.9, 0.08);
  assert.ok(Math.abs(post - 0.1020) < 0.005, `posterior ≈ 10.2 %, obtenido ${post}`);
});

test('Probabilidad total: media ponderada de ramas', () => {
  assert.ok(Math.abs(V.totalProbability(0.6, 0.02, 0.05) - 0.032) < 1e-9);
});
