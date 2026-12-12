import { test } from 'node:test';
import assert from 'node:assert/strict';
import { toHistory } from '../src/alphavantage.js';

test('toHistory returns closing prices, oldest first, as numbers', () => {
  const data = {
    'Time Series (Daily)': {
      '2026-12-10': { '4. close': '424.1500' },
      '2026-12-08': { '4. close': '410.0000' },
      '2026-12-09': { '4. close': '415.5000' },
    },
  };

  assert.deepEqual(toHistory('TSLA', data).points, [
    { date: '2026-12-08', close: 410 },
    { date: '2026-12-09', close: 415.5 },
    { date: '2026-12-10', close: 424.15 },
  ]);
});

test('toHistory turns "Error Message" into a 404', () => {
  assert.throws(() => toHistory('ZZZZZZ', { 'Error Message': 'Invalid API call.' }), { status: 404 });
});

test('toHistory turns the daily-limit message into a 429', () => {
  assert.throws(() => toHistory('TSLA', { Information: 'You have reached the limit.' }), { status: 429 });
});
