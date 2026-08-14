import { describe, expect, it } from 'vitest';
import { content } from './content';
import { validateContent } from './validate-content';

describe('frozen literary-map content', () => {
  it('contains only publishable verified data', () => {
    expect(validateContent(content)).toEqual([]);
    expect(content.locations.filter((item) => item.isCore)).toHaveLength(11);
    expect(content.locations.every((item) => item.verificationStatus === 'verified')).toBe(true);
    expect(
      content.locations.some(
        (item) => item.modernRegion.includes('静安区') && item.name.includes('多伦路'),
      ),
    ).toBe(false);
  });

  it('keeps location stories, routes, sources, and media references consistent', () => {
    const sourceIds = new Set(content.sources.map((source) => source.id));
    const archiveMediaIds = new Set(
      content.archiveItems.filter((item) => item.mediaPath).map((item) => item.id),
    );

    for (const location of content.locations.filter((item) => item.isCore)) {
      expect(Array.from(location.story).length).toBeGreaterThanOrEqual(120);
      expect(Array.from(location.story).length).toBeLessThanOrEqual(220);
      expect(location.sourceIds.every((id) => sourceIds.has(id))).toBe(true);
      expect(location.mediaIds.every((id) => archiveMediaIds.has(id))).toBe(true);
    }

    expect(content.routeSegments.map((route) => route.order)).toEqual(
      content.routeSegments.map((_, index) => index + 1),
    );
  });
});
