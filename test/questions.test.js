'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('path');

const E = require(path.join(__dirname, '..', 'engine.js'));
const V = require(path.join(__dirname, '..', 'variants.js'));
const bank = require(path.join(__dirname, '..', 'questions.js'));
const es = require(path.join(__dirname, '..', 'i18n', 'es.js'));
const ca = require(path.join(__dirname, '..', 'i18n', 'ca.js'));

function template(id) {
  return bank.TEMPLATES.find((item) => item.id === id);
}

test('bf04 conserva los datos exactos hasta el resultado final', () => {
  const item = template('bf04');
  const params = { total: 1000, ill: 10, se: 0.95, fp: 0.1 };
  const solved = item.solve(params);
  const expected = V.bayesPosterior(10 / 1000, 0.95, 0.1);

  assert.strictEqual(solved.truePos, 9.5);
  assert.strictEqual(solved.falsePos, 99);
  assert.ok(Math.abs(solved.answer - expected) < 0.00005);
  assert.match(solved.options[item.correct], /^8,8/);
});

test('bf04 solo genera frecuencias naturales enteras', () => {
  const item = template('bf04');
  const random = E.seededRandom(20260716);

  for (let index = 0; index < 2000; index += 1) {
    const params = item.params(random);
    assert.ok(Number.isInteger(params.ill * params.se));
    assert.ok(Number.isInteger((params.total - params.ill) * params.fp));
  }
});

test('las variantes que antes repetían opciones ahora son inequívocas', () => {
  const cases = [
    ['cd01', { ab: 8, bNoa: 15, total: 66 }],
    ['cd03', { total: 66, nb: 43, ab: 28 }],
    ['cd03', { total: 80, nb: 41, ab: 21 }],
    ['pt02', { ae: 10, be: 20, aNe: 37, bNe: 30 }],
  ];

  cases.forEach(([id, params]) => {
    const item = template(id);
    const options = item.solve(params).options;
    assert.strictEqual(new Set(options).size, options.length, id);
    assert.strictEqual(options.filter((option) => option === options[item.correct]).length, 1, id);
  });
});

test('in01 no ofrece otra respuesta exacta cuando el posterior es 50 %', () => {
  const item = template('in01');
  const params = { pr: 0.02, se: 0.98, fp: 0.02 };
  assert.strictEqual(V.bayesPosterior(params.pr, params.se, params.fp), 0.5);

  [es, ca].forEach((pack) => {
    const text = pack.bank.in01(params, item.solve(params), V);
    assert.doesNotMatch(text.options.join(' '), /50\s*%/);
    assert.doesNotMatch(text.explanation, /superan con creces|superen de bon tros/);
  });
});

test('las urnas con selección ponderada no se describen como equiprobables', () => {
  const params = { w1: 0.4, c1: 0.1, c2: 0.5 };

  ['pt03p', 'tp03'].forEach((id) => {
    const item = template(id);
    const solved = item.solve(params);
    assert.doesNotMatch(es.bank[id](params, solved, V).prompt, /al azar/);
    assert.doesNotMatch(ca.bank[id](params, solved, V).prompt, /a l'atzar/);
  });
});

test('el banco de Bayes ofrece contextos variados en ambos idiomas', () => {
  const checks = [
    [es, /enfermedad|enferm[oa]/i, [
      /llueve/i, /correo no deseado/i, /intrusión/i, /fraud/i,
      /sustancia prohibida/i, /especie protegida/i,
    ]],
    [ca, /malaltia|malalt/i, [
      /plou/i, /correu brossa/i, /intrusió/i, /frau|fraud/i,
      /substància prohibida/i, /espècie protegida/i,
    ]],
  ];

  checks.forEach(([pack, medicalPattern, contextPatterns], packIndex) => {
    const random = E.seededRandom(20260720 + packIndex);
    const prompts = bank.BAYES_TEMPLATES.map((item) => (
      bank.instantiate(item, pack.bank, random).prompt
    ));
    const medicalCount = prompts.filter((prompt) => medicalPattern.test(prompt)).length;
    const combined = prompts.join(' ');

    assert.ok(medicalCount <= 6, pack.code + ': ' + medicalCount + ' contextos médicos');
    contextPatterns.forEach((pattern) => assert.match(combined, pattern, pack.code));
  });
});
