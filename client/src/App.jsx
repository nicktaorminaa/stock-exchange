import { useEffect, useState } from 'react';
import QuoteCard from './components/QuoteCard.jsx';
import TickerForm from './components/TickerForm.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import PriceChart from './components/PriceChart.jsx';
import { fetchQuote } from './api.js';
import { formatPrice, formatChange } from './format.js';
import './App.css';

function App() {
  const [symbol, setSymbol] = useState('TSLA');
  const [refreshCount, setRefreshCount] = useState(0);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkedAt, setCheckedAt] = useState(null);

  // Runs on first load, and again whenever symbol or refreshCount changes.
  useEffect(() => {
    // If the user asks for RKLB while the TSLA request is still on its way,
    // the TSLA answer may arrive last. This flag lets us ignore stale answers.
    let ignore = false;

    async function loadQuote() {
      setLoading(true);
      try {
        const data = await fetchQuote(symbol);
        if (!ignore) {
          setQuote(data);
          setError(null);
          setCheckedAt(new Date());
        }
      } catch (err) {
        if (!ignore) {
          setQuote(null);
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadQuote();

    // Cleanup: React runs this before the effect runs again (and on unmount).
    return () => {
      ignore = true;
    };
  }, [symbol, refreshCount]);

  // Browser tab title, e.g. "TSLA: 424.15 -0.31 (-0.07%)"
  useEffect(() => {
    document.title = quote
      ? `${quote.symbol}: ${formatPrice(quote.currentPrice)} ${formatChange(quote.change, quote.changePercent)}`
      : 'Stock Exchange';
  }, [quote]);

  function handleSearch(nextSymbol) {
    if (nextSymbol === symbol) {
      // Same ticker: setSymbol wouldn't change anything, so the effect wouldn't rerun.
      handleRefresh();
    } else {
      setSymbol(nextSymbol);
    }
  }

  function handleRefresh() {
    setRefreshCount((count) => count + 1);
  }

  return (
    <>
      <header className="top-bar">
        <h1 className="brand">Stock Exchange</h1>
      </header>

      <main className="page">
        <TickerForm onSearch={handleSearch} onRefresh={handleRefresh} loading={loading} />

        {error && !loading && <p className="message error">Could not load the quote: {error}</p>}
        {loading && !quote && <p className="message">Loading {symbol}…</p>}

        {quote && (
          <ErrorBoundary key={`${quote.symbol}-${refreshCount}`}>
            <div className={loading ? 'is-refreshing' : undefined}>
              <QuoteCard quote={quote} />
            </div>
            {checkedAt && (
              <p className="checked-at">Checked at {checkedAt.toLocaleTimeString()}</p>
            )}
          </ErrorBoundary>
        )}

        {/* Its own boundary, so a chart problem never takes the quote down with it */}
        {quote && (
          <ErrorBoundary key={quote.symbol}>
            <PriceChart symbol={quote.symbol} />
          </ErrorBoundary>
        )}
      </main>
    </>
  );
}

export default App;
