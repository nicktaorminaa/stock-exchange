import express from 'express';
import { getQuote } from './finnhub.js';

const app = express();
const PORT = 3001;

// Check if the FINNHUB_API_KEY environment variable is set
if (!process.env.FINNHUB_API_KEY) {
  console.error('Error: FINNHUB_API_KEY environment variable is not set.');
  process.exit(1);
}

// Health check 
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' }); 
}); 

//Define a route to get stock quote for a given symbol
app.get('/api/quote/:symbol', async (req, res) => {
  const symbol = req.params.symbol.toUpperCase();
  const quote = await getQuote(symbol);
  res.json(quote);
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});