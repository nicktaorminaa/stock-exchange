import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import TickerForm from './TickerForm.jsx';

function setup() {
  const onSearch = vi.fn(); // a fake function that remembers how it was called
  const onRefresh = vi.fn();
  render(<TickerForm onSearch={onSearch} onRefresh={onRefresh} loading={false} />);
  return { onSearch, onRefresh, input: screen.getByLabelText('Ticker symbol') };
}

describe('TickerForm', () => {
  it('sends the typed ticker in capitals', () => {
    const { onSearch, input } = setup();

    fireEvent.change(input, { target: { value: 'rklb' } });
    fireEvent.click(screen.getByRole('button', { name: 'Look up' }));

    expect(onSearch).toHaveBeenCalledWith('RKLB');
  });

  it('refuses a ticker with symbols in it', () => {
    const { onSearch, input } = setup();

    fireEvent.change(input, { target: { value: 'ab$c' } });
    fireEvent.click(screen.getByRole('button', { name: 'Look up' }));

    expect(onSearch).not.toHaveBeenCalled();
    expect(screen.getByText(/Use letters, numbers/)).toBeTruthy();
  });

  it('calls onRefresh from the Refresh button', () => {
    const { onRefresh } = setup();

    fireEvent.click(screen.getByRole('button', { name: /Refresh/ }));

    expect(onRefresh).toHaveBeenCalledTimes(1);
  });
});
