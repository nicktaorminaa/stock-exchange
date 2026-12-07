import { useEffect, useState } from 'react';
import QuoteCard from './components/QuoteCard.jsx';
import { fetchQuote } from './api.js';

function App() {
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadQuote() {
      try {
        const data = await fetchQuote('TSLA');
        setQuote(data);
      } catch (err) {
        setError(err.message);
      }
    }

    loadQuote();
  }, []);

  return (
    <main>
      <h1>Stock Exchange</h1>

      {error && <p className="error">Could not load the quote: {error}</p>}
      {!error && !quote && <p>Loading…</p>}
      {quote && <QuoteCard quote={quote} />}
    </main>
  );
}

export default App;