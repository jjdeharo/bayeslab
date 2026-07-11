'use strict';

// Verificación automática de las variantes parametrizadas de los dos bancos.
// Comprueba, sobre muchas variantes por plantilla:
//  1. la derivación numérica (check) coincide consigo misma en valores de prueba;
//  2. hay exactamente `optionCount` opciones, todas distintas;
//  3. los índices correct/trap son válidos y distintos;
//  4. enunciado, pista, explicación y opciones se generan sin error.
// No sustituye la lectura a ojo de una muestra (la matemática no valida la redacción).

const path = require('path');
const V = require(path.join(__dirname, '..', 'variants.js'));
const bank = require(path.join(__dirname, '..', 'questions.js'));
const es = require(path.join(__dirname, '..', 'i18n', 'es.js'));

const VARIANTS_PER_TEMPLATE = 400;
const SEED = 20260711;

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

function stripTags(html) { return String(html).replace(/<[^>]*>/g, '').trim(); }

let errors = 0;
let checked = 0;
const random = seeded(SEED);

bank.TEMPLATES.forEach((tmpl) => {
  for (let i = 0; i < VARIANTS_PER_TEMPLATE; i += 1) {
    const p = tmpl.params(random);
    const v = tmpl.solve(p);
    const text = es.bank[tmpl.id] ? es.bank[tmpl.id](p, v, V) : {};
    const options = v.options || text.options || [];
    const tag = `${tmpl.id} #${i}`;

    // 1. Verificación numérica
    const pair = tmpl.check(p, v);
    if (pair) {
      // Tolerancia 0.06: absorbe el redondeo de presentación (hasta 1 decimal en
      // %) pero sigue detectando cualquier fórmula mal derivada (difieren mucho más).
      if (!Number.isFinite(pair[0]) || !Number.isFinite(pair[1]) || Math.abs(pair[0] - pair[1]) > 0.06) {
        console.error(`✗ ${tag}: check no coincide (${pair[0]} vs ${pair[1]})`);
        errors += 1;
      }
    }

    // 2. Número de opciones y distinción
    if (options.length !== tmpl.optionCount) {
      console.error(`✗ ${tag}: ${options.length} opciones, se esperaban ${tmpl.optionCount}`);
      errors += 1;
    }
    const normalized = options.map((o) => stripTags(o));
    const unique = new Set(normalized);
    if (unique.size !== normalized.length) {
      console.error(`✗ ${tag}: opciones repetidas → [${normalized.join(' | ')}]`);
      errors += 1;
    }

    // 3. Índices
    if (tmpl.correct < 0 || tmpl.correct >= tmpl.optionCount) { console.error(`✗ ${tag}: correct fuera de rango`); errors += 1; }
    if (tmpl.trap != null && (tmpl.trap === tmpl.correct)) { console.error(`✗ ${tag}: trap == correct`); errors += 1; }

    // 4. Textos presentes
    if (!text.prompt || !stripTags(text.prompt)) { console.error(`✗ ${tag}: enunciado vacío`); errors += 1; }
    if (!text.explanation || !stripTags(text.explanation)) { console.error(`✗ ${tag}: explicación vacía`); errors += 1; }
    options.forEach((o, k) => { if (o == null || String(o) === '') { console.error(`✗ ${tag}: opción ${k} vacía`); errors += 1; } });

    checked += 1;
  }
});

console.log(`\nVerificadas ${checked} variantes de ${bank.TEMPLATES.length} plantillas (${VARIANTS_PER_TEMPLATE} por plantilla).`);
if (errors) { console.error(`\n${errors} problema(s) detectado(s).`); process.exit(1); }
console.log('Todas las variantes son correctas.');
