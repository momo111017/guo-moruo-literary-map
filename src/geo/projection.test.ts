import { describe, expect, it } from 'vitest';
import { createLiteraryProjection } from './projection';

describe('createLiteraryProjection', () => {
  it('projects coordinates inside the East Asia map bounds', () => {
    const map = createLiteraryProjection(900, 620);
    const leshan = map.projectCoordinate([103.55, 29.42]);
    const ichikawa = map.projectCoordinate([139.92, 35.73]);
    expect(leshan).not.toBeNull();
    expect(ichikawa).not.toBeNull();
    expect((ichikawa?.[0] ?? 0) - (leshan?.[0] ?? 0)).toBeGreaterThan(300);
  });

  it('rejects invalid or out-of-bounds coordinates', () => {
    const map = createLiteraryProjection(900, 620);
    expect(map.projectCoordinate([0, 0])).toBeNull();
    expect(map.projectCoordinate([Number.NaN, 29])).toBeNull();
  });
});
