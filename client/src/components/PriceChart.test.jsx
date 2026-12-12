import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import PriceChart from './PriceChart.jsx';

// 70 trading days of made-up closes: 100, 101, 102, ...
const points = Array.from({ length: 70 }, (_, i) => ({
  date: `2026-09-${String(i + 1).padStart(2, '0')}`,
  close: 100 + i,
}));

function respondWith(body, status = 200) {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve(new Response(JSON.stringify(body), { status }))));
}

describe('PriceChart', () => {
  it('draws the last month in green when the price went up', async () => {
    respondWith({ symbol: 'TSLA', points });
    render(<PriceChart symbol="TSLA" />);

    const chart = await screen.findByRole('img');
    expect(chart.getAttribute('class')).toBe('chart up');
    expect(screen.getByText('Low 149.00 · High 169.00')).toBeTruthy(); // last 21 points
  });

  it('switches to three months', async () => {
    respondWith({ symbol: 'TSLA', points });
    render(<PriceChart symbol="TSLA" />);
    await screen.findByRole('img');

    fireEvent.click(screen.getByRole('button', { name: '3M' }));

    expect(screen.getByText('Low 107.00 · High 169.00')).toBeTruthy(); // last 63 points
  });

  it('shows the price and date of the day under the pointer', async () => {
    respondWith({ symbol: 'TSLA', points });
    const { container } = render(<PriceChart symbol="TSLA" />);
    await screen.findByRole('img');

    const frame = container.querySelector('.chart-frame');
    // jsdom doesn't lay out the page, so give the chart a pretend size
    frame.getBoundingClientRect = () => ({ left: 0, top: 0, width: 600, height: 200 });

    fireEvent.pointerMove(frame, { clientX: 300 }); // the middle of the 1M chart
    expect(screen.getByText('159.00')).toBeTruthy();
    expect(screen.getByText('2026-09-60')).toBeTruthy();

    fireEvent.pointerLeave(frame);
    expect(screen.queryByText('2026-09-60')).toBeNull();
  });

  it('shows the server message when the chart is not set up', async () => {
    respondWith({ error: 'The price chart is not set up.' }, 503);
    render(<PriceChart symbol="TSLA" />);

    expect(await screen.findByText(/Chart unavailable: The price chart is not set up/)).toBeTruthy();
  });
});
