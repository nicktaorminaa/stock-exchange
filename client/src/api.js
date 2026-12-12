// Shared by every request: GET a URL from our server and return its JSON,
// or throw an Error with a message a person can read.
async function getJson(url) {
  const response = await fetch(url);

  // If the server is down, the body may not be JSON, so don't let parsing crash.
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Prefer the message from our Express error handler, if there is one.
    throw new Error(data?.error ?? `Server responded with HTTP ${response.status}`);
  }

  // A 200 response that isn't JSON means we reached the wrong thing (e.g. no proxy).
  if (!data) {
    throw new Error('The server response was not JSON. Check the /api proxy in vite.config.js.');
  }

  return data;
}

export function fetchQuote(symbol) {
  return getJson(`/api/quote/${encodeURIComponent(symbol)}`);
}

export function fetchHistory(symbol) {
  return getJson(`/api/history/${encodeURIComponent(symbol)}`);
}
