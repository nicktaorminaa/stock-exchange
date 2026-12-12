import { describe, it, expect } from 'vitest';
import { toCoordinates, toLinePath, toAreaPath, nearestIndex } from './chartMath.js';

const points = [
  { date: '2026-12-08', close: 10 },
  { date: '2026-12-09', close: 30 },
  { date: '2026-12-10', close: 20 },
];

describe('toCoordinates', () => {
  it('spreads points from the left edge to the right edge', () => {
    const xs = toCoordinates(points, 100, 50, 0).map((point) => point.x);
    expect(xs).toEqual([0, 50, 100]);
  });

  it('puts the lowest close at the bottom and the highest at the top', () => {
    const ys = toCoordinates(points, 100, 50, 0).map((point) => point.y);
    expect(ys).toEqual([50, 0, 25]); // SVG y grows downward
  });

  it('draws a flat line in the middle range when every price is the same', () => {
    const flat = [{ close: 5 }, { close: 5 }];
    expect(toCoordinates(flat, 100, 50, 0).every((point) => Number.isFinite(point.y))).toBe(true);
  });
});

describe('paths', () => {
  const coordinates = [{ x: 0, y: 10 }, { x: 5, y: 2 }];

  it('builds a line path', () => {
    expect(toLinePath(coordinates)).toBe('M0.0 10.0 L5.0 2.0');
  });

  it('closes the area along the bottom', () => {
    expect(toAreaPath(coordinates, 50)).toBe('M0.0 10.0 L5.0 2.0 L5.0 50 L0.0 50 Z');
  });
});

describe('nearestIndex', () => {
  // 5 points on a 600-wide chart with 8 padding sit at x = 8, 154, 300, 446, 592
  it('snaps to the closest point', () => {
    expect(nearestIndex(8, 5, 600)).toBe(0);
    expect(nearestIndex(300, 5, 600)).toBe(2);
    expect(nearestIndex(370, 5, 600)).toBe(2); // closer to 300 than to 446
    expect(nearestIndex(380, 5, 600)).toBe(3); // closer to 446
  });

  it('never returns an index outside the data', () => {
    expect(nearestIndex(-50, 5, 600)).toBe(0); // left of the chart
    expect(nearestIndex(900, 5, 600)).toBe(4); // right of the chart
  });
});
