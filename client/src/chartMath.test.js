import { describe, it, expect } from 'vitest';
import { toCoordinates, toLinePath, toAreaPath } from './chartMath.js';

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
