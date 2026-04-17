'use strict';

const { calcStats } = require('./stats');

async function makeRequest(url, method, headers, body, timeout) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);
  const start = Date.now();
  try {
    const opts = { method, headers, signal: controller.signal };
    if (body && method !== 'GET' && method !== 'HEAD') opts.body = body;
    const res = await fetch(url, opts);
    const latency = Date.now() - start;
    await res.text();
    return { ok: true, status: res.status, latency };
  } catch (err) {
    return { ok: false, status: 0, latency: Date.now() - start, error: err.message };
  } finally {
    clearTimeout(timer);
  }
}

async function runLoad({ url, method, headers, body, concurrency, requests, duration, timeout, onProgress }) {
  const results = [];
  const startTime = Date.now();
  let sent = 0;
  let done = 0;

  const isDurationMode = duration > 0;
  const total = isDurationMode ? Infinity : requests;

  async function worker() {
    while (true) {
      if (!isDurationMode && sent >= total) break;
      if (isDurationMode && Date.now() - startTime >= duration * 1000) break;
      sent++;
      const r = await makeRequest(url, method, headers, body, timeout);
      results.push(r);
      done++;
      if (onProgress) onProgress(done, sent);
    }
  }

  const workers = Array.from({ length: concurrency }, () => worker());
  await Promise.all(workers);

  const elapsed = (Date.now() - startTime) / 1000;
  const latencies = results.filter(r => r.ok).map(r => r.latency);
  const errors = results.filter(r => !r.ok).length;
  const statusCodes = {};
  for (const r of results) {
    statusCodes[r.status] = (statusCodes[r.status] || 0) + 1;
  }

  return {
    url,
    method,
    concurrency,
    totalRequests: results.length,
    successCount: results.length - errors,
    errorCount: errors,
    elapsed: Math.round(elapsed * 100) / 100,
    rps: Math.round((results.length / elapsed) * 100) / 100,
    stats: calcStats(latencies),
    statusCodes,
    errors: results.filter(r => !r.ok).slice(0, 10).map(r => r.error),
  };
}

module.exports = { runLoad };
