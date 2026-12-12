import path from 'node:path';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { HttpError } from './errors.js';

// Letters, digits, dots and dashes, 1 to 10 characters: TSLA, RKLB, BRK.B, BF-B
const SYMBOL_PATTERN = /^[A-Z0-9.-]{1,10}$/;

// Reads :symbol from the URL, cleans it up, and rejects obvious junk
// before we spend an API call on it.
function readSymbol(req) {
  const symbol = req.params.symbol.trim().toUpperCase();
  if (!SYMBOL_PATTERN.test(symbol)) {
    throw new HttpError(400, `"${req.params.symbol}" is not a valid ticker.`);
  }
  return symbol;
}

// The app gets the functions it needs passed in ("dependency injection").
// The real server passes the real Finnhub/Alpha Vantage functions;
// the tests pass fakes, so they run without a network or an API key.
export function createApp({ getQuote, getHistory }) {
  const app = express();

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  app.get('/api/quote/:symbol', async (req, res) => {
    const quote = await getQuote(readSymbol(req));
    res.json(quote);
  });

  app.get('/api/history/:symbol', async (req, res) => {
    const history = await getHistory(readSymbol(req));
    res.json(history);
  });

  // Any other /api address gets a JSON 404 instead of Express's HTML page.
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // In production, this one server also hands out the built React app
  // (client/dist, made by `npm run build` in client/). In development the folder
  // usually doesn't exist and Vite serves the page instead.
  const clientDist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../client/dist');
  if (existsSync(clientDist)) {
    app.use(express.static(clientDist));
  }

  // Error handler. Express recognizes it because it takes FOUR arguments.
  app.use((err, _req, res, _next) => {
    const status = err.status ?? 500;

    // Only log real surprises. A user typing a fake ticker isn't a server problem.
    if (status >= 500) {
      console.error(err);
    }

    res.status(status).json({ error: err.message });
  });

  return app;
}
