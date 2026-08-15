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
    render(
      <Timeline
        events={content.timelineEvents}
        currentEventId="event-1892"
        isPlaying={false}
        onSelect={onSelect}
        onTogglePlay={onTogglePlay}
      />,
    );

    await user.click(screen.getByRole('button', { name: '1921' }));
    expect(onSelect).toHaveBeenCalledWith('event-1921');
    await user.click(screen.getByRole('button', { name: '播放行旅' }));
    expect(onTogglePlay).toHaveBeenCalledOnce();
  });

  it('uses arrow keys to select adjacent events', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    render(
      <Timeline
        events={content.timelineEvents}
        currentEventId="event-1892"
        isPlaying={false}
        onSelect={onSelect}
        onTogglePlay={vi.fn()}
      />,
    );

    screen.getByRole('button', { name: '1892' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(onSelect).toHaveBeenCalledWith('event-1910');
  });
});
