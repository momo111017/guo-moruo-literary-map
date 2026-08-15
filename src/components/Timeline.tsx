import { useEffect, useRef } from 'react';
import type { TimelineEvent } from '../content/types';

interface TimelineProps {
  events: TimelineEvent[];
  currentEventId: string;
  isPlaying: boolean;
  onSelect: (eventId: string) => void;
  onTogglePlay: () => void;
}

export function Timeline({ events, currentEventId, isPlaying, onSelect, onTogglePlay }: TimelineProps) {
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
          {isPlaying ? '暂停行旅' : '播放行旅'}
        </button>
        <div className="timeline__now" aria-live="polite">
          <strong>{events[currentIndex].year}</strong>
          <span>{events[currentIndex].title}</span>
        </div>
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
