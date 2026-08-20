import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { content } from '../content/content';
import { createLiteraryProjection } from '../geo/projection';
import { LiteraryMap } from './LiteraryMap';

describe('LiteraryMap', () => {
  it('uses one fixed geographic plane without zoom controls', () => {
    render(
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
    expect(screen.getByTestId('literary-map')).toHaveAttribute('viewBox', '0 0 1586 992');
    expect(screen.getByTestId('literary-map')).toHaveAttribute('preserveAspectRatio', 'xMidYMid meet');
    expect(screen.getByTestId('map-texture')).toHaveAttribute('href', '/media/east-asia-ink-texture-v2.png');
    expect(screen.getByTestId('map-land').getAttribute('d')).toMatch(/^M/);
    expect(screen.getByTestId('map-admin-borders').getAttribute('d')).toMatch(/^M/);
    expect(screen.getByTestId('map-borders').getAttribute('d')).toMatch(/^M/);

    const mapLayerClasses = Array.from(screen.getByTestId('literary-map').children)
      .map((element) => element.getAttribute('class'));
    expect(mapLayerClasses.indexOf('map-land')).toBeLessThan(mapLayerClasses.indexOf('map-admin-borders'));
    expect(mapLayerClasses.indexOf('map-admin-borders')).toBeLessThan(mapLayerClasses.indexOf('map-borders'));

    const map = createLiteraryProjection(1586, 992);
    for (const location of content.locations) {
      const [x, y] = map.projectCoordinate(location.coordinates)!;
      expect(screen.getByTestId(`map-point-${location.id}`)).toHaveAttribute(
        'transform',
        `translate(${x} ${y})`,
      );
    }
  });

  it('keeps map points and the mobile place index interactive', () => {
    const onSelectLocation = vi.fn();
    render(
      <LiteraryMap
        locations={content.locations}
        routes={content.routeSegments}
        year={1914}
        activePeriodId="study-japan"
        periodIdsInOrder={content.periods.map((period) => period.id)}
        periodFilterId={null}
        currentLocationIds={['okayama']}
        selectedLocationId="okayama"
        onSelectLocation={onSelectLocation}
      />,
    );

    fireEvent.keyDown(screen.getByTestId('map-point-fukuoka'), { key: 'Enter' });
    expect(onSelectLocation).toHaveBeenLastCalledWith('fukuoka');

    fireEvent.click(screen.getByRole('button', { name: '冈山旧制第六高等学校' }));
    expect(onSelectLocation).toHaveBeenLastCalledWith('okayama');
  });
});
