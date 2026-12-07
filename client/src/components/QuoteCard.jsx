import StatRow from './StatRow.jsx';
import { formatPrice, formatChange } from '../format.js';

function QuoteCard({ quote }) {
  const isUp = quote.change >= 0;

  return (
    <section className="quote-card">
      <h2>{quote.symbol}</h2>

      <p className="price">{formatPrice(quote.currentPrice)}</p>
      <p className={isUp ? 'change up' : 'change down'}>
        {isUp ? '▲' : '▼'} {formatChange(quote.change, quote.changePercent)}
      </p>

      <dl className="stats">
        <StatRow label="Day High" value={formatPrice(quote.dayHigh)} />
        <StatRow label="Day Low" value={formatPrice(quote.dayLow)} />
        <StatRow label="Prev Close" value={formatPrice(quote.previousClose)} />
        <StatRow label="Open" value={formatPrice(quote.open)} />
      </dl>

      <p className="updated">As of {new Date(quote.timestamp).toLocaleString()}</p>
    </section>
  );
}

export default QuoteCard;