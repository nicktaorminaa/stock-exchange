import { HttpError } from './errors.js';

const BASE_URL = 'https://finnhub.io/api/v1';

// Turn Finnhub's raw JSON into the shape our client expects.
// Kept separate from the network call so it can be tested on its own (Module 7).
export function toQuote(symbol, data) {
  // For a ticker that doesn't exist, Finnhub doesn't send an error.
  // It answers 200 OK with zeros and nulls, e.g. {"c":0,"d":null,...,"t":0}.
  // A real quote always has a timestamp and a price, so we check for those.
  if (!data || !data.t || !data.c) {
    throw new HttpError(404, `No quote found for "${symbol}". Check the ticker and try again.`);
  }

  return {
    symbol,
    currentPrice: data.c,
    change: data.d,
    changePercent: data.dp,
    dayHigh: data.h,
    dayLow: data.l,
    open: data.o,
    previousClose: data.pc,
    timestamp: new Date(data.t * 1000).toISOString(),
  };
}

// Get stock quote for a given symbol
export async function getQuote(symbol) {
  const url = new URL(`${BASE_URL}/quote`);
  url.searchParams.set('symbol', symbol);
  url.searchParams.set('token', process.env.FINNHUB_API_KEY);

  // Fetch the quote data from Finnhub API
  const response = await fetch(url);

  // 429 = too many requests. The free plan allows 60 calls a minute.
  if (response.status === 429) {
    throw new HttpError(429, 'Too many requests to Finnhub. Wait a minute and try again.');
  }

  // Any other failure (bad key = 401, Finnhub down = 5xx) is Finnhub's problem, not the user's.
  // 502 "Bad Gateway" means "the service behind me failed".
  if (!response.ok) {
    throw new HttpError(502, `Finnhub responded with HTTP ${response.status}`);
  }

  const data = await response.json();
  return toQuote(symbol, data);
}
