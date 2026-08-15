import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { content } from '../content/content';
import { LocationPanel } from './LocationPanel';

describe('LocationPanel', () => {
  it('shows a textual fallback when field media fails to load', () => {
    const location = content.locations.find((item) => item.id === 'leshan-shawan')!;
    const media = content.archiveItems.filter((item) => location.mediaIds.includes(item.id));
    const sources = content.sources.filter((source) => location.sourceIds.includes(source.id));
    render(<LocationPanel location={location} media={media} sources={sources} onClose={vi.fn()} />);

    fireEvent.error(screen.getByRole('img', { name: media[0].alt }));
    expect(screen.getByText('实地影像暂不可用')).toBeInTheDocument();
  });

  it('hides the fieldwork section when a location has no field materials', () => {
    const location = content.locations.find((item) => item.id === 'chengdu')!;
    render(<LocationPanel location={location} media={[]} sources={[]} onClose={vi.fn()} />);
    expect(screen.queryByRole('heading', { name: '实地调研' })).not.toBeInTheDocument();
  });
});
