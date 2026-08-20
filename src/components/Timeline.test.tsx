import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { content } from '../content/content';
import { Timeline } from './Timeline';

describe('Timeline', () => {
  it('supports selecting an event and toggling playback', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const onTogglePlay = vi.fn();
    const onSelectPeriod = vi.fn();
    render(
      <Timeline
        events={content.timelineEvents}
        periods={content.periods}
        activePeriodId={content.periods[0].id}
        currentEventId="event-1892"
        isPlaying={false}
        onSelect={onSelect}
        onSelectPeriod={onSelectPeriod}
        onTogglePlay={onTogglePlay}
      />,
    );

    await user.click(screen.getByRole('button', { name: '1921' }));
    expect(onSelect).toHaveBeenCalledWith('event-1921');
    await user.click(screen.getByRole('button', { name: '播放行旅' }));
    expect(onTogglePlay).toHaveBeenCalledOnce();
    await user.click(screen.getByRole('button', { name: /求学赴日/ }));
    expect(onSelectPeriod).toHaveBeenCalledWith(content.periods[1].id);
    expect(screen.getByRole('button', { name: /少年启蒙/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('uses arrow keys to select adjacent events', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Timeline
        events={content.timelineEvents}
        periods={content.periods}
        activePeriodId={content.periods[0].id}
        currentEventId="event-1892"
        isPlaying={false}
        onSelect={onSelect}
        onSelectPeriod={vi.fn()}
        onTogglePlay={vi.fn()}
      />,
    );

    screen.getByRole('button', { name: '1892' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onSelect).toHaveBeenCalledWith('event-1910');
  });

  it('derives one animated progress state and cancels stale arrivals', () => {
    const props = {
      events: content.timelineEvents,
      periods: content.periods,
      activePeriodId: 'youth',
      isPlaying: false,
      onSelect: vi.fn(),
      onSelectPeriod: vi.fn(),
      onTogglePlay: vi.fn(),
    };
    const view = render(<Timeline {...props} currentEventId="event-1892" />);

    expect(screen.getByTestId('timeline-progress')).toHaveStyle({ width: '0%' });
    expect(screen.getByTestId('timeline-traveler')).toHaveStyle({ left: '0%' });
    expect(screen.queryByTestId('timeline-arrival-pulse')).not.toBeInTheDocument();

    view.rerender(<Timeline {...props} currentEventId="event-1921" />);

    expect(screen.getByTestId('timeline-progress')).toHaveStyle({ width: '31.25%' });
    expect(screen.getByTestId('timeline-traveler')).toHaveStyle({ left: '31.25%' });
    expect(screen.getByTestId('timeline-arrival-pulse')).toHaveAttribute('data-event-id', 'event-1921');
    expect(screen.getByTestId('timeline-now-content')).toHaveAttribute('data-event-id', 'event-1921');

    view.rerender(<Timeline {...props} currentEventId="event-1910" />);
    view.rerender(<Timeline {...props} currentEventId="event-1913" />);
    view.rerender(<Timeline {...props} currentEventId="event-1914" />);
    expect(screen.getAllByTestId('timeline-arrival-pulse')).toHaveLength(1);
    expect(screen.getByTestId('timeline-arrival-pulse')).toHaveAttribute('data-event-id', 'event-1914');

    view.rerender(
      <Timeline
        {...props}
        events={[content.timelineEvents[0]]}
        currentEventId="event-1892"
      />,
    );
    expect(screen.getByTestId('timeline-progress')).toHaveStyle({ width: '0%' });
    expect(screen.getByTestId('timeline-traveler')).toHaveStyle({ left: '0%' });
  });
});
