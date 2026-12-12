// Pure math for the price chart: numbers in, numbers/strings out.
// No React here, which makes it easy to test.

// Turns [{ date, close }, ...] into SVG coordinates inside a width × height box.
// The oldest point goes on the left edge, the newest on the right.
// The lowest close sits at the bottom, the highest at the top
// (SVG's y axis points DOWN, so a bigger price means a smaller y).
export function toCoordinates(points, width, height, padding = 8) {
  if (points.length === 0) return [];

  const closes = points.map((point) => point.close);
  const min = Math.min(...closes);
  const max = Math.max(...closes);
  const range = max - min || 1; // all prices equal → avoid dividing by zero

  const usableWidth = width - padding * 2;
  const usableHeight = height - padding * 2;
  const stepX = points.length > 1 ? usableWidth / (points.length - 1) : 0;

  return points.map((point, index) => ({
    x: padding + index * stepX,
    y: padding + (1 - (point.close - min) / range) * usableHeight,
  }));
}

// [{x:0,y:10},{x:5,y:2}] → "M0.0 10.0 L5.0 2.0" (an SVG path: Move to the first point, Line to the rest)
export function toLinePath(coordinates) {
  return coordinates
    .map(({ x, y }, index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
}

// The same line, closed along the bottom edge, so it can be filled as a shaded area.
export function toAreaPath(coordinates, height) {
  if (coordinates.length === 0) return '';
  const first = coordinates[0];
  const last = coordinates[coordinates.length - 1];
  return `${toLinePath(coordinates)} L${last.x.toFixed(1)} ${height} L${first.x.toFixed(1)} ${height} Z`;
}

// Which point is closest to x (in the SVG's own units)? Used for the hover tooltip.
// This is toCoordinates in reverse: x = padding + index × stepX, solved for index.
export function nearestIndex(x, count, width, padding = 8) {
  if (count < 2) return 0;
  const stepX = (width - padding * 2) / (count - 1);
  const index = Math.round((x - padding) / stepX);
  return Math.min(count - 1, Math.max(0, index)); // stay inside the data
}
