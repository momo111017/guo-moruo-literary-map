import { useMemo, useRef, useState, type PointerEvent, type WheelEvent } from 'react';
import type { Location, RouteSegment } from '../content/types';
import { createLiteraryProjection } from '../geo/projection';
import { getRouteProgress } from '../geo/route-progress';

interface LiteraryMapProps {
  locations: Location[];
  routes: RouteSegment[];
  year: number;
  activePeriodId: string;
  periodFilterId: string | null;
  currentLocationIds: string[];
  selectedLocationId: string | null;
  onSelectLocation: (id: string) => void;
}

const WIDTH = 900;
const HEIGHT = 620;

export function LiteraryMap({
  locations,
  routes,
  year,
  activePeriodId,
  periodFilterId,
  currentLocationIds,
  selectedLocationId,
  onSelectLocation,
}: LiteraryMapProps) {
  const map = useMemo(() => createLiteraryProjection(WIDTH, HEIGHT), []);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const drag = useRef<{ x: number; y: number; originX: number; originY: number } | null>(null);

  const projected = useMemo(() => new Map(locations.map((location) => [
    location.id,
    map.projectCoordinate(location.coordinates),
  ])), [locations, map]);
  const orderedLocations = useMemo(() => [...locations].sort((a, b) => {
    const priority = (location: Location) =>
      (location.id === selectedLocationId ? 2 : 0) + (currentLocationIds.includes(location.id) ? 1 : 0);
    return priority(a) - priority(b);
  }), [locations, selectedLocationId, currentLocationIds]);

  const zoom = (next: number) => setView((current) => ({ ...current, scale: Math.max(1, Math.min(2.4, next)) }));

  const onWheel = (event: WheelEvent<SVGSVGElement>) => {
    event.preventDefault();
    zoom(view.scale + (event.deltaY > 0 ? -0.14 : 0.14));
  };

  const onPointerDown = (event: PointerEvent<SVGSVGElement>) => {
    if (view.scale === 1) return;
    drag.current = { x: event.clientX, y: event.clientY, originX: view.x, originY: view.y };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const onPointerMove = (event: PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const limit = 180 * view.scale;
    setView((current) => ({
      ...current,
      x: Math.max(-limit, Math.min(limit, drag.current!.originX + event.clientX - drag.current!.x)),
      y: Math.max(-limit, Math.min(limit, drag.current!.originY + event.clientY - drag.current!.y)),
    }));
  };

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
          className="literary-map"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`郭沫若文学行旅地图，当前年份 ${year}`}
          onWheel={onWheel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={() => { drag.current = null; }}
          onPointerCancel={() => { drag.current = null; }}
        >
          <rect className="map-water" width={WIDTH} height={HEIGHT} />
          <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
            <path className="map-land" d={map.path(map.land) ?? undefined} />
            <g className="map-grid" aria-hidden="true">
              {[180, 340, 500, 660].map((x) => <line key={`x-${x}`} x1={x} y1="20" x2={x} y2="600" />)}
              {[150, 300, 450].map((y) => <line key={`y-${y}`} x1="20" y1={y} x2="880" y2={y} />)}
            </g>
            <g className="map-routes" aria-hidden="true">
              {routes.map((route) => {
                const from = projected.get(route.fromId);
                const to = projected.get(route.toId);
                if (!from || !to) return null;
                const midX = (from[0] + to[0]) / 2;
                const midY = (from[1] + to[1]) / 2 - Math.min(42, Math.abs(to[0] - from[0]) * 0.1);
                const d = `M ${from[0]} ${from[1]} Q ${midX} ${midY} ${to[0]} ${to[1]}`;
                const progress = getRouteProgress(route, year);
                const dimmed = periodFilterId && route.periodId !== periodFilterId;
                return (
                  <g key={route.id} className={dimmed ? 'is-dimmed' : undefined}>
                    <path className="route-base" d={d} />
                    <path
                      className={`route-progress${route.periodId === activePeriodId ? ' is-current-period' : ''}`}
                      d={d}
                      pathLength="1"
                      strokeDasharray={`${progress} 1`}
                    />
                  </g>
                );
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
                return (
                  <g
                    key={location.id}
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
                    {showLabel && <text x="12" y="-10">{location.name.replace('郭沫若故居', '').replace('活动地', '')}</text>}
                  </g>
                );
              })}
            </g>
          </g>
        </svg>
        <div className="map-tools" aria-label="地图缩放">
          <button type="button" onClick={() => zoom(view.scale + 0.25)} aria-label="放大地图">放大</button>
          <button type="button" onClick={() => zoom(view.scale - 0.25)} aria-label="缩小地图">缩小</button>
          <button type="button" onClick={() => setView({ scale: 1, x: 0, y: 0 })}>复位</button>
        </div>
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
