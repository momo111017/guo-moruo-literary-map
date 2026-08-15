import { describe, expect, it } from 'vitest';
import { content } from '../content/content';
import { appReducer, createInitialState, selectActivePeriod, selectRouteProgress } from './app-state';

describe('app state', () => {
  it('selecting a period jumps to its first event', () => {
    const state = appReducer(createInitialState(content), { type: 'select-period', periodId: 'wartime' }, content);
    expect(state.currentEventId).toBe('event-1938');
    expect(state.periodFilterId).toBe('wartime');
    expect(selectActivePeriod(state, content).id).toBe('wartime');
  });

  it('moving outside a filtered period clears the filter and updates the location', () => {
    const filtered = appReducer(createInitialState(content), { type: 'select-period', periodId: 'wartime' }, content);
    const moved = appReducer(filtered, { type: 'select-event', eventId: 'event-1949' }, content);
    expect(moved.periodFilterId).toBeNull();
    expect(moved.selectedLocationId).toBe('beijing');
  });

  it('continues playback across the selected period boundary', () => {
    const state = {
      currentEventId: 'event-1942',
      periodFilterId: 'wartime',
      selectedLocationId: 'chongqing',
      isPlaying: true,
    };
    const next = appReducer(state, { type: 'next-event' }, content);
    expect(next.currentEventId).toBe('event-1949');
    expect(next.periodFilterId).toBeNull();
    expect(next.isPlaying).toBe(true);
  });

  it('stops playback only after the final event', () => {
    const state = {
      currentEventId: 'event-1978',
      periodFilterId: 'new-china',
      selectedLocationId: 'beijing',
      isPlaying: true,
    };
    expect(appReducer(state, { type: 'next-event' }, content).isPlaying).toBe(false);
  });

  it('derives route progress from the current event year', () => {
    const state = appReducer(createInitialState(content), { type: 'select-event', eventId: 'event-1937' }, content);
    const routes = selectRouteProgress(state, content);
    expect(routes.find(({ segment }) => segment.id === 'route-ichikawa-shanghai')?.progress).toBe(1);
    expect(routes.find(({ segment }) => segment.id === 'route-shanghai-wuhan')?.progress).toBe(0);
  });
});
