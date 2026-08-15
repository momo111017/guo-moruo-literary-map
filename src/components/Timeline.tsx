import { Pause, Play } from '@phosphor-icons/react';
import { useEffect, useRef } from 'react';
import type { Period, TimelineEvent } from '../content/types';

interface TimelineProps {
  events: TimelineEvent[];
  periods: Period[];
  activePeriodId: string;
  currentEventId: string;
  isPlaying: boolean;
  onSelect: (eventId: string) => void;
  onSelectPeriod: (periodId: string) => void;
  onTogglePlay: () => void;
}

export function Timeline({
  events,
  periods,
  activePeriodId,
  currentEventId,
  isPlaying,
  onSelect,
  onSelectPeriod,
  onTogglePlay,
}: TimelineProps) {
  const currentIndex = Math.max(0, events.findIndex((event) => event.id === currentEventId));
  const currentButton = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const button = currentButton.current;
    if (button && typeof button.scrollIntoView === 'function') {
      const reduceMotion = typeof window.matchMedia === 'function'
        && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }, [currentEventId]);

  const step = (offset: number) => {
    const nextIndex = Math.max(0, Math.min(events.length - 1, currentIndex + offset));
    onSelect(events[nextIndex].id);
  };

  return (
    <section className="timeline" aria-label="郭沫若生平时间轴" onKeyDown={(event) => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); step(-1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); step(1); }
    }}>
      <div className="timeline__control">
        <button type="button" className="text-button timeline__play" onClick={onTogglePlay} aria-pressed={isPlaying}>
          {isPlaying ? <Pause size={19} weight="fill" aria-hidden="true" /> : <Play size={19} weight="fill" aria-hidden="true" />}
          {isPlaying ? '暂停行旅' : '播放行旅'}
        </button>
        <div className="timeline__now" aria-live="polite">
          <strong>{events[currentIndex].year}</strong>
          <span>{events[currentIndex].title}</span>
        </div>
      </div>
      <div className="timeline__periods" aria-label="人生阶段筛选">
        {periods.map((period, index) => (
          <button
            type="button"
            key={period.id}
            aria-pressed={period.id === activePeriodId}
            className={period.id === activePeriodId ? 'is-active' : undefined}
            onClick={() => onSelectPeriod(period.id)}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <strong>{period.title}</strong>
            <small>{period.startYear}—{period.endYear}</small>
          </button>
        ))}
      </div>
      <ol className="timeline__events">
        {events.map((event, index) => {
          const active = event.id === currentEventId;
          return (
            <li key={event.id}>
              <button
                ref={active ? currentButton : undefined}
                type="button"
                className={`timeline__event${active ? ' is-active' : ''}${index < currentIndex ? ' is-past' : ''}`}
                aria-current={active ? 'step' : undefined}
                onClick={() => onSelect(event.id)}
              >
                <span className="timeline__dot" aria-hidden="true" />
                <span className="timeline__year">{event.year}</span>
              </button>
            </li>
          );
        })}
      </ol>
      <label className="sr-only" htmlFor="timeline-range">拖动选择时间节点</label>
      <input
        id="timeline-range"
        className="timeline__range"
        type="range"
        min="0"
        max={events.length - 1}
        value={currentIndex}
        onChange={(event) => onSelect(events[Number(event.target.value)].id)}
      />
    </section>
  );
}
