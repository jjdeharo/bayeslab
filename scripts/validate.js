'use strict';

// Validación Monte Carlo de separabilidad bajo el propio modelo (no validez
// empírica). Genera respondentes sintéticos y mide con qué fiabilidad el diseño
// distingue niveles y factores. Herramienta del autor del recurso.

const path = require('path');
const V = require(path.join(__dirname, '..', 'validation-core.js'));

const sims = Number(process.argv[2]) || 500;
const seed = Number(process.argv[3]) || 20260711;
const report = V.runAll(sims, seed);

const pct = (x) => `${(x * 100).toFixed(1)} %`;

console.log(`\n== BayesLab · Validación Monte Carlo ==`);
console.log(`Simulaciones por hipótesis: ${report.sims} · semilla: ${report.seed}\n`);

console.log('— Nivel global (diagnóstico de Bayes) —');
console.log(`Exactitud equilibrada: ${pct(report.level.balancedAccuracy)}`);
report.level.labels.forEach((label, i) => console.log(`  ${label}: ${pct(report.level.perHypothesis[i])}`));
console.log('Matriz de confusión (fila = real, columna = diagnosticado):');
report.level.confusion.forEach((row, i) => console.log(`  ${report.level.labels[i].padEnd(12)} ${row.join('\t')}`));
console.log(`Longitud media: ${report.level.meanLength.toFixed(2)} · provisionales: ${pct(report.level.provisionalRate)}\n`);

function factorBlock(title, block) {
  console.log(`— ${title} —`);
  console.log(`Exactitud equilibrada media: ${pct(block.balancedAccuracy)} · longitud media: ${block.meanLength.toFixed(2)} · indeterminados: ${pct(block.indeterminateRate)}`);
  block.labels.forEach((id) => {
    const f = block.perFactor[id];
    console.log(`  ${id.padEnd(22)} sens ${pct(f.sensitivity)} · espec ${pct(f.specificity)} · equil ${pct(f.balanced)}`);
  });
  console.log('');
}

factorBlock('Factores de error de Bayes', report.errors);
factorBlock('Prerrequisitos', report.prereqs);

const worst = Math.min(
  ...report.level.perHypothesis,
  ...report.errors.labels.map((id) => report.errors.perFactor[id].balanced),
  ...report.prereqs.labels.map((id) => report.prereqs.perFactor[id].balanced),
);
if (worst < 0.70) { console.log(`⚠ Alguna hipótesis/factor por debajo del 70 % (${pct(worst)}): revisa dificultades, verosimilitudes o añade ítems.`); process.exitCode = 0; }
else console.log(`Todas las hipótesis y factores por encima del umbral orientativo del 70 % (mínimo ${pct(worst)}).`);
