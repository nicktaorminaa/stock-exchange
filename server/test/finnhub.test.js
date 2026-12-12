import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toQuote } from '../src/finnhub.js';

// A real response, from Module 0.
const tsla = { c: 424.15, d: -0.31, dp: -0.073, h: 425.56, l: 415.43, o: 419.4925, pc: 424.46, t: 1796237082 };

test('toQuote renames Finnhub fields to readable names', () => {
  const quote = toQuote('TSLA', tsla);

  assert.equal(quote.symbol, 'TSLA');
  assert.equal(quote.currentPrice, 424.15);
  assert.equal(quote.dayHigh, 425.56);
  assert.equal(quote.dayLow, 415.43);
  assert.equal(quote.previousClose, 424.46);
  assert.equal(quote.open, 419.4925);
});

test('toQuote turns seconds into an ISO date (not January 1970)', () => {
  assert.equal(toQuote('TSLA', tsla).timestamp, '2026-12-02T18:44:42.000Z');
});

test('toQuote returns exactly the fields the client expects', () => {
  // If someone renames a field (like openPrice in Module 4), this test fails.
  assert.deepEqual(Object.keys(toQuote('TSLA', tsla)).sort(), [
    'change', 'changePercent', 'currentPrice', 'dayHigh', 'dayLow',
    'open', 'previousClose', 'symbol', 'timestamp',
  ]);
});

test('toQuote throws a 404 for the zeros Finnhub sends for unknown tickers', () => {
  const unknown = { c: 0, d: null, dp: null, h: 0, l: 0, o: 0, pc: 0, t: 0 };

  assert.throws(() => toQuote('ZZZZZZ', unknown), { status: 404 });
});
