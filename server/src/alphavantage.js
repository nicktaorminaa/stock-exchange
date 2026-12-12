import { HttpError } from './errors.js';

const BASE_URL = 'https://www.alphavantage.co/query';

// Finnhub's free plan has no price history, so the chart uses Alpha Vantage.
// Its free plan allows only 25 calls a DAY, so we remember each answer until the date changes.
const cache = new Map(); // "TSLA" → { day: "2026-12-11", history: {...} }
// Requests still waiting on Alpha Vantage, so two at once share one call.
const pending = new Map(); // "TSLA" → Promise

// Turn Alpha Vantage's JSON into [{ date, close }, ...], oldest first.
export function toHistory(symbol, data) {
  // Alpha Vantage answers 200 OK even for problems, with a message instead of data.
  if (data?.['Error Message']) {
    throw new HttpError(404, `No price history found for "${symbol}".`);
  }
  if (data?.Information || data?.Note) {
    // This covers the daily limit AND the one-call-per-second limit, so pass on Alpha Vantage's own words.
    throw new HttpError(429, `Alpha Vantage says: ${data.Information || data.Note}`);
  }

  const series = data?.['Time Series (Daily)'];
  if (!series) {
    throw new HttpError(502, 'Alpha Vantage sent an answer we did not understand.');
  }

  const points = Object.entries(series)
    .map(([date, values]) => ({ date, close: Number(values['4. close']) }))
    .sort((a, b) => a.date.localeCompare(b.date)); // "2026-12-01" sorts like a date

  return { symbol, points };
}

export async function getHistory(symbol) {
  const today = new Date().toISOString().slice(0, 10);
  const cached = cache.get(symbol);
  if (cached && cached.day === today) {
    return cached.history;
  }
  // Already asking for this ticker? Wait for that answer instead of calling again.
  if (pending.has(symbol)) {
    return pending.get(symbol);
  }
  const request = fetchHistory(symbol, today).finally(() => pending.delete(symbol));
  pending.set(symbol, request);
  return request;
}

async function fetchHistory(symbol, today) {
  const apiKey = process.env.ALPHA_VANTAGE_API_KEY;
  if (!apiKey) {
    throw new HttpError(503, 'The price chart is not set up. Add ALPHA_VANTAGE_API_KEY to server/.env.');
  }

  const url = new URL(BASE_URL);
  url.searchParams.set('function', 'TIME_SERIES_DAILY');
  url.searchParams.set('symbol', symbol);
  url.searchParams.set('outputsize', 'compact'); // the last 100 trading days
  url.searchParams.set('apikey', apiKey);

  const response = await fetch(url);
  if (!response.ok) {
    throw new HttpError(502, `Alpha Vantage responded with HTTP ${response.status}`);
  }

  const history = toHistory(symbol, await response.json());
  cache.set(symbol, { day: today, history });
  return history;
}