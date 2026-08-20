import { geoMercator, geoPath, type GeoPath, type GeoProjection } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import worldTopology from 'world-atlas/countries-10m.json';
import adminTopologySource from '../assets/east-asia-admin1-10m.json';
import type { Coordinates } from '../content/types';

type TopologyLike = {
  type: 'Topology';
  objects: {
    land: unknown;
    countries: unknown;
  };
};

type AdminTopologyLike = {
  type: 'Topology';
  objects: {
    admin1: unknown;
  };
};

type AdminGeometry = {
  properties?: {
    adm0_a3?: string;
  };
};

const MAP_BOUNDS = {
  minLongitude: 95,
  maxLongitude: 145,
  minLatitude: 8,
  maxLatitude: 50,
} as const;

const boundsFeature = {
  type: 'Polygon' as const,
  coordinates: [[
    [MAP_BOUNDS.minLongitude, MAP_BOUNDS.minLatitude],
    [MAP_BOUNDS.minLongitude, MAP_BOUNDS.maxLatitude],
    [MAP_BOUNDS.maxLongitude, MAP_BOUNDS.maxLatitude],
    [MAP_BOUNDS.maxLongitude, MAP_BOUNDS.minLatitude],
    [MAP_BOUNDS.minLongitude, MAP_BOUNDS.minLatitude],
  ]],
};

export interface LiteraryProjection {
  projection: GeoProjection;
  path: GeoPath;
  land: GeoJSON.Feature | GeoJSON.FeatureCollection;
  borders: GeoJSON.MultiLineString;
  administrativeBorders: GeoJSON.MultiLineString;
  projectCoordinate: (coordinates: Coordinates) => [number, number] | null;
}

export function createLiteraryProjection(width: number, height: number): LiteraryProjection {
  const projection = geoMercator()
    .center([120, 29])
    .fitExtent(
      [[24, 24], [Math.max(48, width - 24), Math.max(48, height - 24)]],
      boundsFeature,
    )
    .clipExtent([[0, 0], [width, height]]);

  const topology = worldTopology as unknown as TopologyLike;
  const land = feature(topology as never, topology.objects.land as never) as unknown as
    | GeoJSON.Feature
    | GeoJSON.FeatureCollection;
  const borders = mesh(
    topology as never,
    topology.objects.countries as never,
    (left, right) => left !== right,
  ) as unknown as GeoJSON.MultiLineString;
  const adminTopology = adminTopologySource as unknown as AdminTopologyLike;
  const administrativeBorders = mesh(
    adminTopology as never,
    adminTopology.objects.admin1 as never,
    (left, right) => {
      const leftAdmin = left as unknown as AdminGeometry;
      const rightAdmin = right as unknown as AdminGeometry;

      return (
        left !== right
        && leftAdmin.properties?.adm0_a3 === rightAdmin.properties?.adm0_a3
      );
    },
  ) as unknown as GeoJSON.MultiLineString;

  return {
    projection,
    path: geoPath(projection),
    land,
    borders,
    administrativeBorders,
    projectCoordinate(coordinates) {
      const [longitude, latitude] = coordinates;
      if (
        !Number.isFinite(longitude) ||
        !Number.isFinite(latitude) ||
        longitude < MAP_BOUNDS.minLongitude ||
        longitude > MAP_BOUNDS.maxLongitude ||
        latitude < MAP_BOUNDS.minLatitude ||
        latitude > MAP_BOUNDS.maxLatitude
      ) {
        return null;
      }

      const point = projection([longitude, latitude]);
      return point ? [point[0], point[1]] : null;
    },
  };
}

export { MAP_BOUNDS };
