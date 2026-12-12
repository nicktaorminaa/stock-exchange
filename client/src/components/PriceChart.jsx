import { useState } from 'react';
import { useHistory } from '../useHistory.js';
import { toCoordinates, toLinePath, toAreaPath } from '../chartMath.js';
import { formatPrice } from '../format.js';
import './PriceChart.css';

// Trading days, not calendar days: the market is closed on weekends and holidays.
const RANGES = [
  { label: '1M', days: 21 },
  { label: '3M', days: 63 },
];

// The SVG's own coordinate system. CSS stretches it to fit the page width.
const WIDTH = 600;
const HEIGHT = 200;

function PriceChart({ symbol }) {
  const { history, error } = useHistory(symbol);
  const [range, setRange] = useState(RANGES[0]);

  let body;
  if (error) {
    body = <p className="message">Chart unavailable: {error}</p>;
  } else if (!history) {
    body = <p className="message">Loading chart…</p>;
  } else if (history.points.length < 2) {
    body = <p className="message">Not enough price history to draw a chart.</p>;
  } else {
    const points = history.points.slice(-range.days);
    const coordinates = toCoordinates(points, WIDTH, HEIGHT);
    const first = points[0];
    const last = points[points.length - 1];
    const isUp = last.close >= first.close;
    const closes = points.map((point) => point.close);

    body = (
      <>
        <svg
          className={isUp ? 'chart up' : 'chart down'}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          preserveAspectRatio="none"
          role="img"
          aria-label={`${symbol} closing prices from ${first.date} to ${last.date}: ${formatPrice(first.close)} to ${formatPrice(last.close)}`}
        >
          <path className="area" d={toAreaPath(coordinates, HEIGHT)} />
          <path className="line" d={toLinePath(coordinates)} vectorEffect="non-scaling-stroke" />
        </svg>
        <div className="chart-axis">
          <span>{first.date}</span>
          <span>
            Low {formatPrice(Math.min(...closes))} · High {formatPrice(Math.max(...closes))}
          </span>
          <span>{last.date}</span>
        </div>
      </>
    );
  }

  return (
    <section className="price-chart">
      <div className="chart-header">
        <h3 className="section-title">Price History</h3>
        <div className="range-buttons" role="group" aria-label="Chart range">
          {RANGES.map((option) => (
            <button
              key={option.label}
              type="button"
              aria-pressed={option.label === range.label}
              onClick={() => setRange(option)}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>
      {body}
    </section>
  );
}

export default PriceChart;
