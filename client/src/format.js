// 419.4925 → "419.49"
export function formatPrice(value) {
  return value.toFixed(2);
}

// (-0.31, -0.073) → "-0.31 (-0.07%)"     (2.5, 0.59) → "+2.50 (+0.59%)"
export function formatChange(change, percent) {
  const sign = change > 0 ? '+' : '';
  return `${sign}${change.toFixed(2)} (${sign}${percent.toFixed(2)}%)`;
}