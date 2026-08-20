import { useMemo } from 'react';
import type { Location, RouteSegment } from '../content/types';
import { getMapLabelPlacement, getMapPlaceLabel } from '../geo/place-label';
import { createLiteraryProjection } from '../geo/projection';
import { getRouteEra } from '../geo/route-visibility';

const MAP_WIDTH = 1586;
const MAP_HEIGHT = 992;
const literaryProjection = createLiteraryProjection(MAP_WIDTH, MAP_HEIGHT);
const landPath = literaryProjection.path(literaryProjection.land) ?? undefined;
const borderPath = literaryProjection.path(literaryProjection.borders) ?? undefined;
const administrativeBorderPath = literaryProjection.path(literaryProjection.administrativeBorders) ?? undefined;

interface LiteraryMapProps {
  locations: Location[];
  routes: RouteSegment[];
  year: number;
  activePeriodId: string;
  periodIdsInOrder: string[];
  periodFilterId: string | null;
  currentLocationIds: string[];
  selectedLocationId: string | null;
  onSelectLocation: (id: string) => void;
}

export function LiteraryMap({
  locations,
  routes,
  year,
  activePeriodId,
  periodIdsInOrder,
  periodFilterId,
  currentLocationIds,
  selectedLocationId,
  onSelectLocation,
}: LiteraryMapProps) {
  const projected = useMemo(() => new Map(locations.map((location) => [
    location.id,
    literaryProjection.projectCoordinate(location.coordinates),
  ])), [locations]);
  const orderedLocations = useMemo(() => [...locations].sort((a, b) => {
    const priority = (location: Location) =>
      (location.id === selectedLocationId ? 2 : 0) + (currentLocationIds.includes(location.id) ? 1 : 0);
    return priority(a) - priority(b);
  }), [locations, selectedLocationId, currentLocationIds]);

  return (
    <div className="map-shell">
      <div className="map-heading">
        <div>
          <span className="eyebrow">EAST ASIA · 1892—1978</span>
          <h2>沿着地点，重读一位作家的时代轨迹</h2>
        </div>
        <div className="map-legend" aria-label="地图图例">
          <span><i className="legend-dot legend-dot--solid" />核心地点</span>
          <span><i className="legend-dot legend-dot--ring" />当前关联</span>
        </div>
      </div>
      <div className="map-stage">
        <svg
          data-testid="literary-map"
          className="literary-map"
          viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`}
          preserveAspectRatio="xMidYMid meet"
          role="img"
          aria-label={`郭沫若文学行旅地图，当前年份 ${year}`}
        >
          <rect className="map-water" width={MAP_WIDTH} height={MAP_HEIGHT} />
          <image
            data-testid="map-texture"
            href="/media/east-asia-ink-texture-v2.png"
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
            preserveAspectRatio="none"
          />
          <path className="map-land-shadow" d={landPath} aria-hidden="true" />
          <path data-testid="map-land" className="map-land" d={landPath} aria-hidden="true" />
          <path
            data-testid="map-admin-borders"
            className="map-admin-borders"
            d={administrativeBorderPath}
            aria-hidden="true"
          />
          <path data-testid="map-borders" className="map-borders" d={borderPath} aria-hidden="true" />
          <g className="map-routes" aria-hidden="true">
              {routes.map((route) => {
                const from = projected.get(route.fromId);
                const to = projected.get(route.toId);
                if (!from || !to) return null;
                const midX = (from[0] + to[0]) / 2;
                const midY = (from[1] + to[1]) / 2 - Math.min(42, Math.abs(to[0] - from[0]) * 0.1);
                const d = `M ${from[0]} ${from[1]} Q ${midX} ${midY} ${to[0]} ${to[1]}`;
                const era = getRouteEra(route.periodId, activePeriodId, periodIdsInOrder);
                if (era === 'future') return null;
                return <path key={route.id} className={`route-line route-line--${era}`} d={d} />;
              })}
          </g>
          <g className="map-locations">
              {orderedLocations.map((location) => {
                const point = projected.get(location.id);
                if (!point) return null;
                const selected = location.id === selectedLocationId;
                const direct = currentLocationIds.includes(location.id);
                const visiting = location.visits.some((visit) => year >= visit.startYear && year <= visit.endYear);
                const dimmed = periodFilterId && !location.periodIds.includes(periodFilterId);
                const showLabel = selected || direct || visiting || location.periodIds.includes(activePeriodId);
                const labelPlacement = getMapLabelPlacement(location.id);
                return (
                  <g
                    key={location.id}
                    data-testid={`map-point-${location.id}`}
                    role="button"
                    tabIndex={0}
                    aria-label={`${location.name}，${location.visits.map((visit) => `${visit.startYear}至${visit.endYear}年`).join('、')}`}
                    aria-pressed={selected}
                    className={`map-location${selected ? ' is-selected' : ''}${direct ? ' is-direct' : ''}${visiting ? ' is-visiting' : ''}${dimmed ? ' is-dimmed' : ''}`}
                    transform={`translate(${point[0]} ${point[1]})`}
                    onClick={() => onSelectLocation(location.id)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault();
                        onSelectLocation(location.id);
                      }
                    }}
                  >
                    <circle className="location-hit" r="22" />
                    <circle className="location-halo" r="14" />
                    <circle className="location-dot" r={selected ? 7 : 5.5} />
                    {showLabel && (
                      <text x={labelPlacement.x} y={labelPlacement.y} textAnchor={labelPlacement.anchor}>
                        {getMapPlaceLabel(location.name)}
                      </text>
                    )}
                  </g>
                );
              })}
          </g>
        </svg>
        <div className="map-year-stamp" aria-hidden="true"><span>{year}</span><small>当前节点</small></div>
      </div>
      <div className="map-place-index" aria-label="当前阶段地点列表">
        {locations.filter((location) => location.periodIds.includes(activePeriodId)).map((location) => (
          <button
            type="button"
            key={location.id}
            aria-pressed={location.id === selectedLocationId}
            onClick={() => onSelectLocation(location.id)}
          >
            {location.name.replace('郭沫若故居', '故居').replace('活动地', '')}
          </button>
        ))}
      </div>
    </div>
  );
}
