'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { generateHtml } = require('../src/report');

const mockResult = {
  url: 'http://example.com',
  method: 'GET',
  concurrency: 10,
  totalRequests: 100,
  successCount: 98,
  errorCount: 2,
  elapsed: 5.5,
  rps: 18.18,
  stats: { min: 50, max: 500, mean: 120, p50: 100, p95: 300, p99: 450, stddev: 60 },
  statusCodes: { 200: 98, 0: 2 },
  errors: ['ECONNREFUSED', 'timeout'],
};

test('generateHtml retorna string HTML', () => {
  const html = generateHtml(mockResult);
  assert.ok(typeof html === 'string');
  assert.ok(html.startsWith('<!DOCTYPE html>'));
});

test('generateHtml incluye URL objetivo', () => {
  const html = generateHtml(mockResult);
  assert.ok(html.includes('http://example.com'));
});

test('generateHtml incluye métricas p50/p95/p99', () => {
  const html = generateHtml(mockResult);
  assert.ok(html.includes('p50'));
  assert.ok(html.includes('p95'));
  assert.ok(html.includes('p99'));
});

test('generateHtml incluye sección de errores cuando hay errores', () => {
  const html = generateHtml(mockResult);
  assert.ok(html.includes('ECONNREFUSED'));
});

test('generateHtml no incluye sección de errores cuando no hay', () => {
  const r = { ...mockResult, errors: [], errorCount: 0 };
  const html = generateHtml(r);
  assert.ok(!html.includes('<h2>Errores</h2>'));
});

test('generateHtml incluye todos los status codes', () => {
  const html = generateHtml(mockResult);
  assert.ok(html.includes('>200<'));
});
