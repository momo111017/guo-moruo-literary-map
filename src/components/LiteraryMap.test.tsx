import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { content } from '../content/content';
import { LiteraryMap } from './LiteraryMap';

describe('LiteraryMap', () => {
  it('uses one fixed image plane without zoom controls', () => {
    const { container } = render(
      <LiteraryMap
        locations={content.locations}
        routes={content.routeSegments}
        year={1892}
        activePeriodId="youth"
        periodIdsInOrder={content.periods.map((period) => period.id)}
        periodFilterId={null}
        currentLocationIds={['leshan-shawan']}
        selectedLocationId="leshan-shawan"
        onSelectLocation={vi.fn()}
      />,
    );

    expect(screen.queryByLabelText('放大地图')).not.toBeInTheDocument();
    expect(screen.queryByLabelText('缩小地图')).not.toBeInTheDocument();
    expect(container.querySelector('svg')).toHaveAttribute('viewBox', '0 0 1586 992');
    expect(container.querySelector('svg')).toHaveAttribute('preserveAspectRatio', 'xMidYMid slice');
    expect(container.querySelector('image')).toHaveAttribute('href', '/media/east-asia-ink-map-background-v1.png');
  });
});
