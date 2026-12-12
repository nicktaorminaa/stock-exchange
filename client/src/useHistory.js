import { useEffect, useState } from 'react';
import { fetchHistory } from './api.js';

// A custom hook: our own reusable piece of state + effect.
// Any component can call useHistory('TSLA') and get { history, error }.
// Hook names must start with "use" so React (and the linter) know the hook rules apply.
export function useHistory(symbol) {
  const [history, setHistory] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setHistory(null);
      setError(null);
      try {
        const data = await fetchHistory(symbol);
        if (!ignore) setHistory(data);
      } catch (err) {
        if (!ignore) setError(err.message);
      }
    }

    load();
    return () => {
      ignore = true;
    };
  }, [symbol]);

  return { history, error };
}
