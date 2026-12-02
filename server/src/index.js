import express from 'express';
import { getQuote } from './finnhub.js';

const app = express();
const PORT = 3001;

// Fail fast: without a key, every quote request would fail anyway.
if (!process.env.FINNHUB_API_KEY) {
  console.error('Missing FINNHUB_API_KEY. Copy .env.example to .env and add your key.');
  process.exit(1);
}

// Health check: proves the server is up
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/api/quote/:symbol', async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const quote = await getQuote(symbol);
  res.json(quote);
});

// Error handler. Express recognizes it because it takes FOUR arguments.
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});