import QuoteCard from './components/QuoteCard.jsx';
import { mockQuote } from './mockQuote.js';

function App() {
  return (
    <main>
      <h1>Stock Exchange</h1>
      <QuoteCard quote={mockQuote} />
    </main>
  );
}

export default App;