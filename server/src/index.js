import { createApp } from './app.js';
import { getQuote } from './finnhub.js';
import { getHistory } from './alphavantage.js';

// Hosting services tell the app which port to use through PORT.
const PORT = process.env.PORT ?? 3001;

// Check if the FINNHUB_API_KEY environment variable is set
if (!process.env.FINNHUB_API_KEY) {
  console.error('Error: FINNHUB_API_KEY environment variable is not set.');
  process.exit(1);
}

const app = createApp({ getQuote, getHistory });

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
