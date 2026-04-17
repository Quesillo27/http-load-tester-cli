#!/usr/bin/env node
'use strict';

const { Command } = require('commander');
const { runLoad } = require('./runner');
const { printTable, saveReport } = require('./report');
const path = require('path');

const program = new Command();

program
  .name('loadtest')
  .description('CLI para pruebas de carga HTTP con métricas p50/p95/p99 y reporte HTML')
  .version('1.0.0')
  .argument('<url>', 'URL objetivo')
  .option('-m, --method <method>', 'Método HTTP', 'GET')
  .option('-c, --concurrency <n>', 'Workers concurrentes', '10')
  .option('-n, --requests <n>', 'Total de peticiones (modo count)', '100')
  .option('-d, --duration <s>', 'Duración en segundos (modo time, ignora -n)', '0')
  .option('-t, --timeout <ms>', 'Timeout por petición en ms', '5000')
  .option('-H, --header <header>', 'Cabecera HTTP (clave:valor, repetible)', [])
  .option('-b, --body <body>', 'Body de la petición (POST/PUT/PATCH)')
  .option('-o, --output <file>', 'Guardar reporte HTML en archivo')
  .option('-j, --json', 'Mostrar resultado en JSON')
  .action(async (url, opts) => {
    const concurrency = parseInt(opts.concurrency, 10);
    const requests = parseInt(opts.requests, 10);
    const duration = parseInt(opts.duration, 10);
    const timeout = parseInt(opts.timeout, 10);

    const headers = {};
    const rawHeaders = Array.isArray(opts.header) ? opts.header : [opts.header];
    for (const h of rawHeaders.filter(Boolean)) {
      const sep = h.indexOf(':');
      if (sep > 0) {
        headers[h.slice(0, sep).trim()] = h.slice(sep + 1).trim();
      }
    }
    if (opts.body && !headers['Content-Type']) {
      headers['Content-Type'] = 'application/json';
    }

    if (!opts.json) {
      const mode = duration > 0 ? `${duration}s` : `${requests} peticiones`;
      console.log(`\n🚀 Iniciando load test: ${opts.method} ${url}`);
      console.log(`   Concurrencia: ${concurrency} | Modo: ${mode} | Timeout: ${timeout}ms`);
      process.stdout.write('   Progreso: ');
    }

    let lastPct = -1;
    const onProgress = (done, sent) => {
      if (opts.json || duration > 0) return;
      const pct = Math.floor((done / requests) * 20);
      if (pct > lastPct) {
        process.stdout.write('█'.repeat(pct - lastPct));
        lastPct = pct;
      }
    };

    const result = await runLoad({
      url,
      method: opts.method.toUpperCase(),
      headers,
      body: opts.body,
      concurrency,
      requests,
      duration,
      timeout,
      onProgress,
    });

    if (!opts.json) process.stdout.write('\n');

    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      printTable(result);
    }

    if (opts.output) {
      const outPath = path.resolve(opts.output);
      saveReport(result, outPath);
      console.log(`📄 Reporte HTML guardado en: ${outPath}`);
    }

    const hasErrors = result.errorCount > 0 || result.stats.p99 > 5000;
    process.exit(hasErrors ? 1 : 0);
  });

program.parse();
