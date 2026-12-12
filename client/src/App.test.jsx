import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App.jsx';

const quotes = {
  TSLA: { symbol: 'TSLA', currentPrice: 424.15, change: -0.31, changePercent: -0.073, dayHigh: 425.56, dayLow: 415.43, open: 419.49, previousClose: 424.46, timestamp: '2026-12-02T18:44:42.000Z' },
  RKLB: { symbol: 'RKLB', currentPrice: 47.4, change: 1.98, changePercent: 4.35, dayHigh: 48.1, dayLow: 45.2, open: 45.6, previousClose: 45.42, timestamp: '2026-12-02T18:44:42.000Z' },
};

function jsonResponse(body, status = 200) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

// A fake server: answers /api/quote/... and /api/history/... without a network.
function fakeServer(url) {
  const [, kind, symbol] = url.match(/\/api\/(quote|history)\/(.+)$/);
  if (kind === 'history') {
    return jsonResponse({ symbol, points: [{ date: '2026-12-09', close: 1 }, { date: '2026-12-10', close: 2 }] });
  }
  if (quotes[symbol]) return jsonResponse(quotes[symbol]);
  return jsonResponse({ error: `No quote found for "${symbol}". Check the ticker and try again.` }, 404);
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(fakeServer));
});

function quoteCalls() {
  return fetch.mock.calls.filter(([url]) => url.startsWith('/api/quote/'));
}

describe('App', () => {
  it('loads TSLA first', async () => {
    render(<App />);

    expect(screen.getByText('Loading TSLA…')).toBeTruthy();
    expect(await screen.findByText('424.15')).toBeTruthy();
    expect(document.title).toBe('TSLA: 424.15 -0.31 (-0.07%)');
  });

  it('shows another ticker after a search', async () => {
    render(<App />);
    await screen.findByText('424.15');

    fireEvent.change(screen.getByLabelText('Ticker symbol'), { target: { value: 'rklb' } });
    fireEvent.click(screen.getByRole('button', { name: 'Look up' }));

    expect(await screen.findByText('47.40')).toBeTruthy();
    expect(screen.getByRole('heading', { name: 'RKLB' })).toBeTruthy();
  });

  it('explains an unknown ticker instead of showing zeros', async () => {
    render(<App />);
    await screen.findByText('424.15');

    fireEvent.change(screen.getByLabelText('Ticker symbol'), { target: { value: 'zzzzzz' } });
    fireEvent.click(screen.getByRole('button', { name: 'Look up' }));

    expect(await screen.findByText(/No quote found for "ZZZZZZ"/)).toBeTruthy();
    expect(screen.queryByText('424.15')).toBeNull();
  });

  it('asks the server again when Refresh is pressed', async () => {
    render(<App />);
    await screen.findByText('424.15');
    const before = quoteCalls().length;

    fireEvent.click(screen.getByRole('button', { name: /Refresh/ }));

    await screen.findByRole('button', { name: /Refresh/ }); // wait for the request to finish
    await vi.waitFor(() => expect(quoteCalls().length).toBe(before + 1));
  });
});
