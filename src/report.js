'use strict';

const fs = require('fs');
const path = require('path');

function formatMs(ms) {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)}s`;
  return `${ms}ms`;
}

function printTable(result) {
  const { url, method, concurrency, totalRequests, successCount, errorCount, elapsed, rps, stats, statusCodes } = result;
  console.log('\n' + '═'.repeat(60));
  console.log(' RESULTADOS DEL LOAD TEST');
  console.log('═'.repeat(60));
  console.log(`  URL:          ${url}`);
  console.log(`  Método:       ${method}`);
  console.log(`  Concurrencia: ${concurrency} workers`);
  console.log(`  Duración:     ${elapsed}s`);
  console.log(`  Total req:    ${totalRequests}`);
  console.log(`  Exitosos:     ${successCount} (${Math.round(successCount / totalRequests * 100)}%)`);
  console.log(`  Errores:      ${errorCount}`);
  console.log(`  RPS:          ${rps}`);
  console.log('─'.repeat(60));
  console.log('  LATENCIA (ms):');
  console.log(`    Min:    ${formatMs(stats.min)}`);
  console.log(`    Mean:   ${formatMs(stats.mean)}`);
  console.log(`    p50:    ${formatMs(stats.p50)}`);
  console.log(`    p95:    ${formatMs(stats.p95)}`);
  console.log(`    p99:    ${formatMs(stats.p99)}`);
  console.log(`    Max:    ${formatMs(stats.max)}`);
  console.log(`    StdDev: ${formatMs(stats.stddev)}`);
  console.log('─'.repeat(60));
  console.log('  CÓDIGOS HTTP:');
  for (const [code, count] of Object.entries(statusCodes)) {
    const bar = '█'.repeat(Math.min(20, Math.round(count / totalRequests * 20)));
    console.log(`    ${code}: ${bar} ${count}`);
  }
  if (result.errors.length > 0) {
    console.log('─'.repeat(60));
    console.log('  ERRORES (primeros 10):');
    result.errors.forEach(e => console.log(`    - ${e}`));
  }
  console.log('═'.repeat(60) + '\n');
}

function generateHtml(result) {
  const { url, method, concurrency, totalRequests, successCount, errorCount, elapsed, rps, stats, statusCodes } = result;
  const timestamp = new Date().toISOString();
  const statusRows = Object.entries(statusCodes)
    .map(([code, count]) => `<tr><td>${code}</td><td>${count}</td><td>${Math.round(count / totalRequests * 100)}%</td></tr>`)
    .join('');

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<title>Load Test Report — ${url}</title>
<style>
  body { font-family: -apple-system, sans-serif; max-width: 900px; margin: 0 auto; padding: 2rem; background: #0f1117; color: #e2e8f0; }
  h1 { color: #7c3aed; } h2 { color: #a78bfa; border-bottom: 1px solid #374151; padding-bottom: .5rem; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 1rem; margin: 1.5rem 0; }
  .card { background: #1e2130; border-radius: 8px; padding: 1rem; text-align: center; border: 1px solid #374151; }
  .card .val { font-size: 2rem; font-weight: bold; color: #7c3aed; }
  .card .lbl { font-size: .75rem; color: #9ca3af; text-transform: uppercase; margin-top: .25rem; }
  table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
  th, td { border: 1px solid #374151; padding: .5rem 1rem; text-align: left; }
  th { background: #1e2130; color: #a78bfa; }
  .bar-row { display: flex; align-items: center; gap: .5rem; margin: .25rem 0; }
  .bar { height: 20px; background: #7c3aed; border-radius: 3px; min-width: 3px; }
  .ok { color: #34d399; } .err { color: #f87171; }
  .meta { color: #9ca3af; font-size: .85rem; margin-bottom: 2rem; }
</style>
</head>
<body>
<h1>HTTP Load Test Report</h1>
<p class="meta">Generado: ${timestamp} | URL: <strong>${url}</strong> | Método: ${method} | Concurrencia: ${concurrency}</p>

<h2>Resumen</h2>
<div class="grid">
  <div class="card"><div class="val">${totalRequests}</div><div class="lbl">Total req</div></div>
  <div class="card"><div class="val ok">${successCount}</div><div class="lbl">Exitosos</div></div>
  <div class="card"><div class="val err">${errorCount}</div><div class="lbl">Errores</div></div>
  <div class="card"><div class="val">${rps}</div><div class="lbl">RPS</div></div>
  <div class="card"><div class="val">${elapsed}s</div><div class="lbl">Duración</div></div>
</div>

<h2>Latencia</h2>
<div class="grid">
  <div class="card"><div class="val">${stats.min}ms</div><div class="lbl">Min</div></div>
  <div class="card"><div class="val">${stats.mean}ms</div><div class="lbl">Media</div></div>
  <div class="card"><div class="val">${stats.p50}ms</div><div class="lbl">p50</div></div>
  <div class="card"><div class="val">${stats.p95}ms</div><div class="lbl">p95</div></div>
  <div class="card"><div class="val">${stats.p99}ms</div><div class="lbl">p99</div></div>
  <div class="card"><div class="val">${stats.max}ms</div><div class="lbl">Max</div></div>
</div>

<h2>Códigos HTTP</h2>
<table>
  <tr><th>Código</th><th>Cantidad</th><th>Porcentaje</th></tr>
  ${statusRows}
</table>
${result.errors.length > 0 ? `<h2>Errores</h2><ul>${result.errors.map(e => `<li>${e}</li>`).join('')}</ul>` : ''}
</body>
</html>`;
}

function saveReport(result, outputPath) {
  const html = generateHtml(result);
  fs.writeFileSync(outputPath, html, 'utf8');
  return outputPath;
}

module.exports = { printTable, saveReport, generateHtml };
