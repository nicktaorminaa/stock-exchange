import { useState } from 'react';
import { useHistory } from '../useHistory.js';
import { toCoordinates, toLinePath, toAreaPath, nearestIndex } from '../chartMath.js';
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

// Turns an SVG coordinate into a CSS percentage, for the HTML dot and label.
// A percentage stays correct however wide the chart is stretched.
function percent(value, total) {
  return `${(value / total) * 100}%`;
}

function PriceChart({ symbol }) {
  const { history, error } = useHistory(symbol);
  const [range, setRange] = useState(RANGES[0]);
  const [hoverIndex, setHoverIndex] = useState(null); // null = pointer not on the chart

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

    // The hovered day's data and its position on the chart (null when not hovering)
    const hovered = hoverIndex === null ? null : points[hoverIndex];
    const spot = hoverIndex === null ? null : coordinates[hoverIndex];

    function handlePointerMove(event) {
      const box = event.currentTarget.getBoundingClientRect();
      const x = ((event.clientX - box.left) / box.width) * WIDTH; // screen pixels → SVG units
      setHoverIndex(nearestIndex(x, points.length, WIDTH));
    }

    body = (
      <>
        <div
          className="chart-frame"
          onPointerMove={handlePointerMove}
          onPointerLeave={() => setHoverIndex(null)}
        >
          <svg
            className={isUp ? 'chart up' : 'chart down'}
            viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
            preserveAspectRatio="none"
            role="img"
            aria-label={`${symbol} closing prices from ${first.date} to ${last.date}: ${formatPrice(first.close)} to ${formatPrice(last.close)}`}
          >
            <path className="area" d={toAreaPath(coordinates, HEIGHT)} />
            <path className="line" d={toLinePath(coordinates)} vectorEffect="non-scaling-stroke" />
            {spot && (
              <line
                className="guide"
                x1={spot.x}
                x2={spot.x}
                y1={0}
                y2={HEIGHT}
                vectorEffect="non-scaling-stroke"
              />
            )}
          </svg>

          {/* HTML, not SVG: the SVG is stretched, which would turn a circle into an oval */}
          {hovered && (
            <>
              <div
                className="chart-dot"
                style={{ left: percent(spot.x, WIDTH), top: percent(spot.y, HEIGHT) }}
              />
              <div
                className={spot.x > WIDTH / 2 ? 'chart-tooltip flip' : 'chart-tooltip'}
                style={{ left: percent(spot.x, WIDTH) }}
              >
                <strong>{formatPrice(hovered.close)}</strong>
                <span>{hovered.date}</span>
              </div>
            </>
          )}
        </div>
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
              onClick={() => {
                setRange(option);
                setHoverIndex(null); // the old index would point at a different day
              }}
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
