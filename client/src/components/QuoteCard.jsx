import StatRow from './StatRow.jsx';
import { formatPrice, formatChange } from '../format.js';
import './QuoteCard.css';

function QuoteCard({ quote }) {
  const isUp = quote.change >= 0;

  return (
    <section className="quote-card">
      <header className="quote-header">
        <h2 className="symbol">{quote.symbol}</h2>
        <p className="updated">As of {new Date(quote.timestamp).toLocaleString()}</p>
      </header>

      <p className="label">Current Value</p>
      <div className="price-line">
        <span className="price">{formatPrice(quote.currentPrice)}</span>
        <span className={isUp ? 'change up' : 'change down'}>
          {isUp ? '▲' : '▼'} {formatChange(quote.change, quote.changePercent)}
        </span>
      </div>

      <h3 className="section-title">Key Stats</h3>
      <dl className="stats">
        <StatRow label="Open" value={formatPrice(quote.open)} />
        <StatRow label="Day High" value={formatPrice(quote.dayHigh)} />
        <StatRow label="Day Low" value={formatPrice(quote.dayLow)} />
        <StatRow label="Prev Close" value={formatPrice(quote.previousClose)} />
      </dl>
    </section>
  );
}

export default QuoteCard;