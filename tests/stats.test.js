'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { calcStats } = require('../src/stats');

test('calcStats retorna ceros con array vacío', () => {
  const s = calcStats([]);
  assert.equal(s.min, 0);
  assert.equal(s.max, 0);
  assert.equal(s.p50, 0);
  assert.equal(s.p99, 0);
});

test('calcStats con un solo valor', () => {
  const s = calcStats([100]);
  assert.equal(s.min, 100);
  assert.equal(s.max, 100);
  assert.equal(s.p50, 100);
  assert.equal(s.p99, 100);
  assert.equal(s.mean, 100);
});

test('calcStats p50 es la mediana', () => {
  const s = calcStats([10, 20, 30, 40, 50]);
  assert.equal(s.p50, 30);
});

test('calcStats p95 correcto', () => {
  const arr = Array.from({ length: 100 }, (_, i) => i + 1);
  const s = calcStats(arr);
  assert.equal(s.p95, 95);
});

test('calcStats p99 correcto', () => {
  const arr = Array.from({ length: 100 }, (_, i) => i + 1);
  const s = calcStats(arr);
  assert.equal(s.p99, 99);
});

test('calcStats mean correcto', () => {
  const s = calcStats([10, 20, 30]);
  assert.equal(s.mean, 20);
});

test('calcStats min y max correctos', () => {
  const s = calcStats([5, 100, 50, 1, 200]);
  assert.equal(s.min, 1);
  assert.equal(s.max, 200);
});

test('calcStats no muta el array original', () => {
  const arr = [30, 10, 20];
  calcStats(arr);
  assert.deepEqual(arr, [30, 10, 20]);
});
