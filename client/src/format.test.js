import { describe, it, expect } from 'vitest';
import { formatPrice, formatChange } from './format.js';

describe('formatPrice', () => {
  it('rounds to two decimals', () => {
    expect(formatPrice(419.4925)).toBe('419.49');
  });

  it('shows a dash instead of crashing on missing values', () => {
    expect(formatPrice(undefined)).toBe('—');
    expect(formatPrice(null)).toBe('—');
  });
});

describe('formatChange', () => {
  it('keeps the minus sign for a drop', () => {
    expect(formatChange(-0.31, -0.073)).toBe('-0.31 (-0.07%)');
  });

  it('adds a plus sign for a rise', () => {
    expect(formatChange(2.5, 0.59)).toBe('+2.50 (+0.59%)');
  });
});
