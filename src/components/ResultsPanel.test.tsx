import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AMENITY_ORDER, type Place } from '../domain/amenities';
import { groupPlacesByCategory } from '../domain/placeNormalizer';
import { ResultsPanel } from './ResultsPanel';

const emptyGroupedPlaces = groupPlacesByCategory([]);

const samplePlace: Place = {
  id: 'sample-food-1',
  name: 'Nhà hàng Ngon',
  category: 'food',
  address: '160 Pasteur',
  location: { lat: 10.777295, lng: 106.695963 },
  distanceMeters: 520,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=food',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&origin=10,106&destination=10,106',
  source: 'sample',
};

describe('ResultsPanel', () => {
  it('renders grouped results as list rows with separate actions', () => {
    render(
      <ResultsPanel
        groupedPlaces={{ ...emptyGroupedPlaces, food: [samplePlace] }}
        enabledCategories={['food']}
        selectedPlaceId={null}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByRole('list', { name: 'Nhà hàng' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Chọn Nhà hàng Ngon' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Mở Maps/ })).toHaveAttribute('href', samplePlace.mapsUrl);
    expect(screen.getByRole('link', { name: /Chỉ đường/ })).toHaveAttribute('href', samplePlace.directionsUrl);
  });

  it('selects a result with click and keyboard actions', async () => {
    const onSelectPlace = vi.fn();
    const user = userEvent.setup();

    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([samplePlace])}
        enabledCategories={['food']}
        selectedPlaceId={samplePlace.id}
        onSelectPlace={onSelectPlace}
      />,
    );

    const selectButton = screen.getByRole('button', { name: 'Chọn Nhà hàng Ngon' });

    await user.click(selectButton);
    await user.keyboard('{Enter}');

    expect(onSelectPlace).toHaveBeenCalledTimes(2);
    expect(onSelectPlace).toHaveBeenNthCalledWith(1, samplePlace);
    expect(onSelectPlace).toHaveBeenNthCalledWith(2, samplePlace);
  });

  it('keeps selected result accessible while using list row anatomy', () => {
    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([samplePlace])}
        enabledCategories={['food']}
        selectedPlaceId={samplePlace.id}
        onSelectPlace={() => undefined}
      />,
    );

    const list = screen.getByRole('list', { name: 'Nhà hàng' });
    const selectButton = within(list).getByRole('button', { name: 'Chọn Nhà hàng Ngon' });
    const distance = within(list).getByText('520 m');

    expect(list).toHaveTextContent('Nhà hàng Ngon');
    expect(list).toHaveTextContent('160 Pasteur');
    expect(list).toContainElement(selectButton);
    expect(list).toContainElement(distance);
    expect(within(list).getByRole('link', { name: /Mở Maps/ })).toHaveAttribute('href', samplePlace.mapsUrl);
    expect(within(list).getByRole('link', { name: /Chỉ đường/ })).toHaveAttribute('href', samplePlace.directionsUrl);
  });

  it('does not select a result when opening action links', async () => {
    const onSelectPlace = vi.fn();
    const user = userEvent.setup();

    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([samplePlace])}
        enabledCategories={['food']}
        selectedPlaceId={null}
        onSelectPlace={onSelectPlace}
      />,
    );

    await user.click(screen.getByRole('link', { name: 'Mở Maps' }));
    await user.click(screen.getByRole('link', { name: 'Chỉ đường' }));

    expect(onSelectPlace).not.toHaveBeenCalled();
  });

  it('renders compact empty state for enabled categories with no results', () => {
    render(
      <ResultsPanel
        groupedPlaces={emptyGroupedPlaces}
        enabledCategories={['food']}
        selectedPlaceId={null}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getAllByText('Chưa có kết quả')).toHaveLength(2);
    expect(screen.getByText('Không có địa điểm trong bán kính và bộ lọc hiện tại.')).toBeInTheDocument();
  });
});
