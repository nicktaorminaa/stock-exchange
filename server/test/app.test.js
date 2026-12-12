import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { HttpError } from '../src/errors.js';

// Fakes instead of the real API calls: fast, free, and the same every time.
const calls = [];
const app = createApp({
  getQuote: async (symbol) => {
    calls.push(symbol);
    if (symbol === 'ZZZZZZ') throw new HttpError(404, 'No quote found for "ZZZZZZ".');
    if (symbol === 'BOOM') throw new Error('Something unexpected');
    return { symbol, currentPrice: 100 };
  },
  getHistory: async (symbol) => ({ symbol, points: [{ date: '2026-12-10', close: 100 }] }),
});

// Start the app on a free port (0 = "any free port") and stop it after the tests.
let server;
let baseUrl;
before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});
after(() => server.close());

async function get(path) {
  const response = await fetch(baseUrl + path);
  return { status: response.status, body: await response.json() };
}

test('GET /api/health answers ok', async () => {
  assert.deepEqual(await get('/api/health'), { status: 200, body: { status: 'ok' } });
});

test('GET /api/quote/:symbol uppercases the ticker', async () => {
  const { status, body } = await get('/api/quote/tsla');

  assert.equal(status, 200);
  assert.equal(body.symbol, 'TSLA');
});

test('a malformed ticker gets a 400 without calling Finnhub', async () => {
  calls.length = 0;
  const { status, body } = await get('/api/quote/%24%24%24'); // "$$$"

  assert.equal(status, 400);
  assert.match(body.error, /not a valid ticker/);
  assert.equal(calls.length, 0);
});

test('an unknown ticker gets the 404 and message from getQuote', async () => {
  const { status, body } = await get('/api/quote/ZZZZZZ');

  assert.equal(status, 404);
  assert.match(body.error, /No quote found/);
});

test('an unexpected error becomes a 500 with JSON', async () => {
  const { status, body } = await get('/api/quote/BOOM');

  assert.equal(status, 500);
  assert.equal(body.error, 'Something unexpected');
});

test('GET /api/history/:symbol returns the points', async () => {
  const { status, body } = await get('/api/history/tsla');

  assert.equal(status, 200);
  assert.equal(body.points.length, 1);
});

test('an unknown /api route gets a JSON 404', async () => {
  assert.deepEqual(await get('/api/nope'), { status: 404, body: { error: 'Not found' } });
});
