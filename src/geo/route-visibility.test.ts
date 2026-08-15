import { describe, expect, it } from 'vitest';
import { getRouteEra } from './route-visibility';

describe('getRouteEra', () => {
  const periodIds = ['period-youth', 'period-japan', 'period-revolution'];

  it('classifies routes relative to the active period', () => {
    expect(getRouteEra('period-youth', 'period-japan', periodIds)).toBe('past');
    expect(getRouteEra('period-japan', 'period-japan', periodIds)).toBe('current');
    expect(getRouteEra('period-revolution', 'period-japan', periodIds)).toBe('future');
  });

  it('rejects an unknown period id', () => {
    expect(() => getRouteEra('missing', 'period-japan', periodIds)).toThrow('Unknown period id');
    expect(() => getRouteEra('period-youth', 'missing', periodIds)).toThrow('Unknown period id');
  });
});
