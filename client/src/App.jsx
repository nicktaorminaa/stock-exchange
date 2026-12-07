import { useEffect, useState } from 'react';
import QuoteCard from './components/QuoteCard.jsx';
import { fetchQuote } from './api.js';
import './App.css';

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
    <>
      <header className="top-bar">
        <h1 className="brand">Stock Exchange</h1>
      </header>

      <main className="page">
        {error && <p className="message error">Could not load the quote: {error}</p>}
        {!error && !quote && <p className="message">Loading…</p>}
        {quote && <QuoteCard quote={quote} />}
      </main>
    </>
  ); 
}

export default App;