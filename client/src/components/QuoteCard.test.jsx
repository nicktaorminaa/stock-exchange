import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import QuoteCard from './QuoteCard.jsx';

const quote = {
  symbol: 'TSLA',
  currentPrice: 424.15,
  change: -0.31,
  changePercent: -0.073,
  dayHigh: 425.56,
  dayLow: 415.43,
  open: 419.4925,
  previousClose: 424.46,
  timestamp: '2026-12-02T18:44:42.000Z',
};

describe('QuoteCard', () => {
  it('shows all three required values', () => {
    render(<QuoteCard quote={quote} />);

    expect(screen.getByText('424.15')).toBeTruthy(); // current value
    expect(screen.getByText('425.56')).toBeTruthy(); // day high
    expect(screen.getByText('415.43')).toBeTruthy(); // day low
    expect(screen.getByText('424.46')).toBeTruthy(); // previous close
  });

  it('shows a drop in red with a down arrow', () => {
    render(<QuoteCard quote={quote} />);

    const change = screen.getByText(/-0\.31/);
    expect(change.textContent).toContain('▼');
    expect(change.className).toBe('change down');
  });

  it('shows a rise in green with an up arrow', () => {
    render(<QuoteCard quote={{ ...quote, change: 2.5, changePercent: 0.59 }} />);

    const change = screen.getByText(/\+2\.50/);
    expect(change.textContent).toContain('▲');
    expect(change.className).toBe('change up');
  });
});
