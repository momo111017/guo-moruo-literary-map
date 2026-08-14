export type Coordinates = readonly [longitude: number, latitude: number];

export type VerificationStatus = 'verified' | 'excluded';

export interface Visit {
  startYear: number;
  endYear: number;
  summary: string;
}

export interface Location {
  id: string;
  name: string;
  modernRegion: string;
  coordinates: Coordinates;
  periodIds: string[];
  visits: Visit[];
  story: string;
  works: string[];
  fieldwork: string[];
  mediaIds: string[];
  sourceIds: string[];
  verificationStatus: VerificationStatus;
  isCore: boolean;
}

export interface Period {
  id: string;
  title: string;
  startYear: number;
  endYear: number;
}

export interface TimelineEvent {
  id: string;
  year: number;
  title: string;
  periodId: string;
  locationIds: string[];
}

export interface RouteSegment {
  id: string;
  fromId: string;
  toId: string;
  periodId: string;
  startYear: number;
  endYear: number;
  order: number;
}

export interface ArchiveItem {
  id: string;
  title: string;
  kind: 'photo' | 'video' | 'quote';
  mediaPath?: string;
  text?: string;
  alt?: string;
}

export interface SourceRecord {
  id: string;
  title: string;
  publisher: string;
  url?: string;
  citation: string;
  accessedAt: string;
}

export interface LiteraryMapContent {
  periods: Period[];
  locations: Location[];
  timelineEvents: TimelineEvent[];
  routeSegments: RouteSegment[];
  archiveItems: ArchiveItem[];
  sources: SourceRecord[];
}
