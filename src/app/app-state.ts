import type { LiteraryMapContent, Location, Period, RouteSegment, TimelineEvent } from '../content/types';
import { getRouteProgress } from '../geo/route-progress';

export interface AppState {
  currentEventId: string;
  periodFilterId: string | null;
  selectedLocationId: string | null;
  isPlaying: boolean;
}

export type AppAction =
  | { type: 'select-event'; eventId: string }
  | { type: 'select-period'; periodId: string | null }
  | { type: 'select-location'; locationId: string }
  | { type: 'toggle-play' }
  | { type: 'pause' }
  | { type: 'next-event' };

export function createInitialState(content: LiteraryMapContent): AppState {
  const firstEvent = content.timelineEvents[0];
  if (!firstEvent) throw new Error('时间轴至少需要一个事件');

  return {
    currentEventId: firstEvent.id,
    periodFilterId: null,
    selectedLocationId: firstCoreLocationId(firstEvent, content),
    isPlaying: false,
  };
}

function firstCoreLocationId(event: TimelineEvent, content: LiteraryMapContent): string | null {
  return event.locationIds.find((id) => content.locations.some((location) => location.id === id && location.isCore)) ?? null;
}

export function appReducer(
  state: AppState,
  action: AppAction,
  content: LiteraryMapContent,
): AppState {
  const events = content.timelineEvents;

  if (action.type === 'select-location') {
    return { ...state, selectedLocationId: action.locationId };
  }

  if (action.type === 'toggle-play') {
    return { ...state, isPlaying: !state.isPlaying };
  }

  if (action.type === 'pause') {
    return { ...state, isPlaying: false };
  }

  if (action.type === 'select-period') {
    if (!action.periodId) return { ...state, periodFilterId: null, isPlaying: false };
    const firstEvent = events.find((event) => event.periodId === action.periodId);
    if (!firstEvent) return state;
    return {
      currentEventId: firstEvent.id,
      periodFilterId: action.periodId,
      selectedLocationId: firstCoreLocationId(firstEvent, content),
      isPlaying: false,
    };
  }

  const moveToEvent = (event: TimelineEvent, keepPlaying: boolean): AppState => ({
    currentEventId: event.id,
    periodFilterId: state.periodFilterId === event.periodId ? state.periodFilterId : null,
    selectedLocationId: firstCoreLocationId(event, content),
    isPlaying: keepPlaying,
  });

  if (action.type === 'select-event') {
    const event = events.find((candidate) => candidate.id === action.eventId);
    return event ? moveToEvent(event, false) : state;
  }

  const currentIndex = events.findIndex((event) => event.id === state.currentEventId);
  const allowed = state.periodFilterId
    ? events.filter((event) => event.periodId === state.periodFilterId)
    : events;
  const allowedIndex = allowed.findIndex((event) => event.id === state.currentEventId);
  const next = allowed[allowedIndex + 1];

  if (!next || currentIndex === -1) return { ...state, isPlaying: false };
  return moveToEvent(next, true);
}

export function selectCurrentEvent(state: AppState, content: LiteraryMapContent): TimelineEvent {
  return content.timelineEvents.find((event) => event.id === state.currentEventId) ?? content.timelineEvents[0];
}

export function selectActivePeriod(state: AppState, content: LiteraryMapContent): Period {
  const current = selectCurrentEvent(state, content);
  return content.periods.find((period) => current.year >= period.startYear && current.year <= period.endYear)
    ?? content.periods[0];
}

export function selectSelectedLocation(state: AppState, content: LiteraryMapContent): Location | null {
  return content.locations.find((location) => location.id === state.selectedLocationId) ?? null;
}

export function selectVisibleLocations(state: AppState, content: LiteraryMapContent): Location[] {
  if (!state.periodFilterId) return content.locations;
  return content.locations.filter((location) => location.periodIds.includes(state.periodFilterId as string));
}

export function selectRouteProgress(state: AppState, content: LiteraryMapContent): Array<{
  segment: RouteSegment;
  progress: number;
}> {
  const year = selectCurrentEvent(state, content).year;
  return content.routeSegments.map((segment) => ({ segment, progress: getRouteProgress(segment, year) }));
}
