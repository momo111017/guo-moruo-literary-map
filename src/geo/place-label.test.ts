import { describe, expect, it } from 'vitest';
import { getMapLabelPlacement, getMapPlaceLabel, getPanelPlaceTitle } from './place-label';

describe('place labels', () => {
  it('uses compact city labels on the map', () => {
    expect(getMapPlaceLabel('乐山沙湾郭沫若故居')).toBe('乐山');
    expect(getMapPlaceLabel('成都四川高等学堂')).toBe('成都');
    expect(getMapPlaceLabel('冈山旧制第六高等学校')).toBe('冈山');
  });

  it('uses the approved editorial title for the Leshan panel', () => {
    expect(getPanelPlaceTitle('leshan-shawan', '乐山沙湾郭沫若故居')).toBe('乐山·沙湾');
  });

  it('separates the first two labels around their points', () => {
    expect(getMapLabelPlacement('leshan-shawan')).toEqual({ x: 0, y: 32, anchor: 'middle' });
    expect(getMapLabelPlacement('chengdu')).toEqual({ x: -12, y: -13, anchor: 'end' });
  });
});
