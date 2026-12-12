import { useState } from 'react';
import './TickerForm.css';

// Same rule as the server: letters, digits, dots and dashes, 1 to 10 characters.
const SYMBOL_PATTERN = /^[A-Z0-9.-]{1,10}$/;
const SUGGESTIONS = ['TSLA', 'RKLB', 'AAPL', 'NVDA'];

function TickerForm({ onSearch, onRefresh, loading }) {
  const [text, setText] = useState('');
  const [problem, setProblem] = useState(null);

  function handleSubmit(event) {
    // A form's default is to reload the whole page. We handle it in React instead.
    event.preventDefault();

    const symbol = text.trim().toUpperCase();
    if (!SYMBOL_PATTERN.test(symbol)) {
      setProblem('Use letters, numbers, "." or "-" (up to 10), like TSLA or BRK.B.');
      return;
    }

    setProblem(null);
    onSearch(symbol);
    setText('');
  }

  return (
    <div className="ticker-tools">
      <form className="ticker-form" onSubmit={handleSubmit}>
        <label htmlFor="ticker-input" className="visually-hidden">
          Ticker symbol
        </label>
        <input
          id="ticker-input"
          value={text}
          onChange={(event) => setText(event.target.value.toUpperCase())}
          placeholder="Enter a ticker, e.g. AAPL"
          autoComplete="off"
          spellCheck="false"
          maxLength={10}
        />
        <button type="submit" disabled={text.trim() === ''}>
          Look up
        </button>
        <button type="button" className="secondary" onClick={onRefresh} disabled={loading}>
          {loading ? 'Refreshing…' : '↻ Refresh'}
        </button>
      </form>

      {problem && <p className="form-problem">{problem}</p>}

      <p className="suggestions">
        Try:{' '}
        {SUGGESTIONS.map((symbol) => (
          <button key={symbol} type="button" className="chip" onClick={() => onSearch(symbol)}>
            {symbol}
          </button>
        ))}
      </p>
    </div>
  );
}

export default TickerForm;
