import { describe, expect, it } from 'vitest';
import type { RouteSegment } from '../content/types';
import { getRouteProgress } from './route-progress';

const segment: RouteSegment = {
  id: 'route-test',
  fromId: 'a',
  toId: 'b',
  periodId: 'period',
  startYear: 1921,
  endYear: 1927,
  order: 1,
};

describe('getRouteProgress', () => {
  it('clamps progress before, during, and after a route', () => {
    expect(getRouteProgress(segment, 1920)).toBe(0);
    expect(getRouteProgress(segment, 1924)).toBeCloseTo(0.5);
    expect(getRouteProgress(segment, 1927)).toBe(1);
    expect(getRouteProgress(segment, 1940)).toBe(1);
  });

  it('rejects a route without a positive duration', () => {
    expect(() => getRouteProgress({ ...segment, endYear: 1921 }, 1921)).toThrow('Invalid route');
  });
});
