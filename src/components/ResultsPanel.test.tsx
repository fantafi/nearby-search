import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AMENITY_ORDER, type Place } from '../domain/amenities';
import { groupPlacesByCategory } from '../domain/placeNormalizer';
import { ResultsPanel } from './ResultsPanel';

const place: Place = {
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
  it('renders grouped result cards and action links', () => {
    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([place])}
        enabledCategories={AMENITY_ORDER}
        selectedPlaceId={null}
        onSelectPlace={() => undefined}
      />,
    );

    const card = screen.getByRole('article');

    expect(screen.getByText('Nhà hàng Ngon')).toBeInTheDocument();
    expect(within(card).queryByText('Nhà hàng, quán ăn')).not.toBeInTheDocument();
    expect(screen.getByText('520 m')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mở Maps' })).toHaveAttribute('href', place.mapsUrl);
    expect(screen.getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute('href', place.directionsUrl);
  });

  it('selects a result with click and keyboard actions', async () => {
    const onSelectPlace = vi.fn();
    const user = userEvent.setup();

    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([place])}
        enabledCategories={['food']}
        selectedPlaceId={place.id}
        onSelectPlace={onSelectPlace}
      />,
    );

    const selectButton = screen.getByRole('button', { name: 'Chọn Nhà hàng Ngon' });
    expect(selectButton).toHaveAttribute('aria-pressed', 'true');

    await user.click(selectButton);
    await user.keyboard('{Enter}');

    expect(onSelectPlace).toHaveBeenCalledTimes(2);
    expect(onSelectPlace).toHaveBeenNthCalledWith(1, place);
    expect(onSelectPlace).toHaveBeenNthCalledWith(2, place);
  });

  it('keeps selected result accessible while using modern row anatomy', () => {
    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([place])}
        enabledCategories={['food']}
        selectedPlaceId={place.id}
        onSelectPlace={() => undefined}
      />,
    );

    const card = screen.getByRole('article');
    const selectButton = within(card).getByRole('button', { name: 'Chọn Nhà hàng Ngon' });
    const distance = within(card).getByText('520 m');

    expect(card).toHaveTextContent('Nhà hàng Ngon');
    expect(card).toHaveTextContent('160 Pasteur');
    expect(card).toContainElement(selectButton);
    expect(card).toContainElement(distance);
    expect(within(card).queryByText('Nhà hàng, quán ăn')).not.toBeInTheDocument();
    expect(selectButton).toHaveAttribute('aria-pressed', 'true');
    expect(within(card).getByRole('link', { name: 'Mở Maps' })).toHaveAttribute('href', place.mapsUrl);
    expect(within(card).getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute('href', place.directionsUrl);
  });

  it('does not select a result when opening action links', async () => {
    const onSelectPlace = vi.fn();
    const user = userEvent.setup();

    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([place])}
        enabledCategories={['food']}
        selectedPlaceId={null}
        onSelectPlace={onSelectPlace}
      />,
    );

    await user.click(screen.getByRole('link', { name: 'Mở Maps' }));
    await user.click(screen.getByRole('link', { name: 'Chỉ đường' }));

    expect(onSelectPlace).not.toHaveBeenCalled();
  });

  it('renders empty state for an enabled group without places', () => {
    render(
      <ResultsPanel
        groupedPlaces={groupPlacesByCategory([])}
        enabledCategories={['park']}
        selectedPlaceId={null}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByText('Chưa có kết quả trong bán kính này.')).toBeInTheDocument();
  });
});
