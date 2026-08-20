import { geoContains } from 'd3-geo';
import { describe, expect, it } from 'vitest';
import { content } from '../content/content';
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

  it('projects every literary location inside the fixed map plane', () => {
    const map = createLiteraryProjection(1586, 992);

    for (const location of content.locations) {
      const point = map.projectCoordinate(location.coordinates);
      expect(point, location.name).not.toBeNull();
      expect(point?.[0], location.name).toBeGreaterThanOrEqual(0);
      expect(point?.[0], location.name).toBeLessThanOrEqual(1586);
      expect(point?.[1], location.name).toBeGreaterThanOrEqual(0);
      expect(point?.[1], location.name).toBeLessThanOrEqual(992);
    }
  });

  it('keeps known geographic relationships in the projected plane', () => {
    const map = createLiteraryProjection(1586, 992);
    const at = (id: string) => map.projectCoordinate(
      content.locations.find((location) => location.id === id)!.coordinates,
    )!;

    expect(at('chengdu')[1]).toBeLessThan(at('leshan-shawan')[1]);
    expect(at('shanghai')[0]).toBeGreaterThan(at('wuhan')[0]);
    expect(at('fukuoka')[0]).toBeGreaterThan(at('shanghai')[0]);
    expect(at('ichikawa')[0]).toBeGreaterThan(at('okayama')[0]);
  });

  it('uses detailed land and border geometry from the same topology', () => {
    const map = createLiteraryProjection(1586, 992);
    const shanghai = content.locations.find((location) => location.id === 'shanghai')!;
    const fukuoka = content.locations.find((location) => location.id === 'fukuoka')!;

    expect(map.path(map.land)).toMatch(/^M/);
    expect(map.path(map.borders)).toMatch(/^M/);
    expect(geoContains(map.land, shanghai.coordinates)).toBe(true);
    expect(geoContains(map.land, fukuoka.coordinates)).toBe(true);
  });

  it('exposes 10m country and same-country Admin 1 boundary paths', () => {
    const map = createLiteraryProjection(1586, 992);

    expect(map.path(map.land)).toMatch(/^M/);
    expect(map.path(map.borders)).toMatch(/^M/);
    expect(map.path(map.administrativeBorders)).toMatch(/^M/);
    expect(map.administrativeBorders.coordinates.length).toBeGreaterThan(50);
  });
});
