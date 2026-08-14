import type { RouteSegment } from '../content/types';

export function getRouteProgress(segment: RouteSegment, year: number): number {
  if (segment.endYear <= segment.startYear) {
    throw new Error(`Invalid route ${segment.id}`);
  }

  return Math.max(0, Math.min(1, (year - segment.startYear) / (segment.endYear - segment.startYear)));
}
