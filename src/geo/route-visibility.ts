export type RouteEra = 'past' | 'current' | 'future';

export function getRouteEra(
  routePeriodId: string,
  activePeriodId: string,
  orderedPeriodIds: string[],
): RouteEra {
  const routeIndex = orderedPeriodIds.indexOf(routePeriodId);
  const activeIndex = orderedPeriodIds.indexOf(activePeriodId);

  if (routeIndex < 0 || activeIndex < 0) {
    throw new Error('Unknown period id');
  }

  if (routeIndex < activeIndex) return 'past';
  if (routeIndex > activeIndex) return 'future';
  return 'current';
}
