import { describe, expect, it } from 'vitest';
import { content } from '../content/content';
import { IMAGE_MAP_HEIGHT, IMAGE_MAP_WIDTH, getImageMapPoint } from './image-map-points';

describe('fixed image map points', () => {
  it('covers every location inside the image plane', () => {
    for (const location of content.locations) {
      const point = getImageMapPoint(location.id);
      expect(point, location.id).not.toBeNull();
      expect(point![0]).toBeGreaterThanOrEqual(0);
      expect(point![0]).toBeLessThanOrEqual(IMAGE_MAP_WIDTH);
      expect(point![1]).toBeGreaterThanOrEqual(0);
      expect(point![1]).toBeLessThanOrEqual(IMAGE_MAP_HEIGHT);
    }
  });
});
