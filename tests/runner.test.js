'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const http = require('http');
const { runLoad } = require('../src/runner');

function startServer(handler) {
  return new Promise((resolve) => {
    const s = http.createServer(handler);
    s.listen(0, '127.0.0.1', () => resolve(s));
  });
}

test('runLoad ejecuta peticiones GET exitosas', async () => {
  const server = await startServer((req, res) => {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end('{"ok":true}');
  });
  const { port } = server.address();
  const result = await runLoad({
    url: `http://127.0.0.1:${port}/`,
    method: 'GET',
    headers: {},
    body: null,
    concurrency: 2,
    requests: 10,
    duration: 0,
    timeout: 2000,
    onProgress: null,
  });
  server.close();
  assert.equal(result.totalRequests, 10);
  assert.equal(result.successCount, 10);
  assert.equal(result.errorCount, 0);
  assert.ok(result.rps > 0);
  assert.ok(result.stats.p50 >= 0);
});

test('runLoad cuenta errores de conexión', async () => {
  const result = await runLoad({
    url: 'http://127.0.0.1:19999/',
    method: 'GET',
    headers: {},
    body: null,
    concurrency: 2,
    requests: 5,
    duration: 0,
    timeout: 500,
    onProgress: null,
  });
  assert.equal(result.errorCount, 5);
  assert.equal(result.successCount, 0);
});

test('runLoad modo duración se detiene en el tiempo', async () => {
  const server = await startServer((req, res) => {
    res.writeHead(200);
    res.end('ok');
  });
  const { port } = server.address();
  const result = await runLoad({
    url: `http://127.0.0.1:${port}/`,
    method: 'GET',
    headers: {},
    body: null,
    concurrency: 2,
    requests: 0,
    duration: 1,
    timeout: 2000,
    onProgress: null,
  });
  server.close();
  assert.ok(result.elapsed >= 1);
  assert.ok(result.totalRequests > 0);
});

test('runLoad incluye statusCodes en resultado', async () => {
  const server = await startServer((req, res) => {
    res.writeHead(201);
    res.end('created');
  });
  const { port } = server.address();
  const result = await runLoad({
    url: `http://127.0.0.1:${port}/`,
    method: 'GET',
    headers: {},
    body: null,
    concurrency: 1,
    requests: 3,
    duration: 0,
    timeout: 2000,
    onProgress: null,
  });
  server.close();
  assert.ok(result.statusCodes[201] > 0);
});

test('runLoad llama onProgress', async () => {
  const server = await startServer((req, res) => {
    res.writeHead(200); res.end('ok');
  });
  const { port } = server.address();
  let calls = 0;
  await runLoad({
    url: `http://127.0.0.1:${port}/`,
    method: 'GET',
    headers: {},
    body: null,
    concurrency: 1,
    requests: 5,
    duration: 0,
    timeout: 2000,
    onProgress: () => { calls++; },
  });
  server.close();
  assert.ok(calls > 0);
});
