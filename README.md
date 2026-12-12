# Stock Exchange App

Looks up a stock (TSLA by default, or any ticker you type) through the Finnhub API and shows:

- [x] Current value
- [x] Low and high for the current day
- [x] Last day's closing value

Plus: a ticker search box, a refresh button, clear messages for unknown tickers, and a 1- or 3-month price chart.

Client: React (Vite) · Server: Node.js + Express

## Running it locally

You need two Terminal tabs, one for each server.

**Tab 1: the server**

```bash
cd server
npm install
cp .env.example .env   # then paste your Finnhub key (and, for the chart, an Alpha Vantage key) into .env
npm run dev            # http://localhost:3001/api/quote/TSLA
```

**Tab 2: the client**

```bash
cd client
npm install
npm run dev            # open http://localhost:5173
```

## Tests

```bash
cd server && npm test    # Node's built-in test runner
cd client && npm test    # Vitest + Testing Library
```

## API

| Route | Returns |
|---|---|
| `GET /api/health` | `{ "status": "ok" }` |
| `GET /api/quote/:symbol` | The quote, or `400` for a malformed ticker, `404` for an unknown one, `429` when Finnhub's rate limit is hit |
| `GET /api/history/:symbol` | Daily closing prices for the last 100 trading days (from Alpha Vantage, cached for the day) |

Finnhub's free plan doesn't include price history, so the chart uses Alpha Vantage's free plan (25 calls a day). The server remembers each ticker's history until the next day, so looking up the same ticker again costs nothing.

## Deploying

The server can also serve the built React app, so the whole thing runs as one web service. See `docs/DEPLOY.md`.
