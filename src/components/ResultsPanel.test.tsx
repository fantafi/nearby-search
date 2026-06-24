import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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

    expect(screen.getByText('Nhà hàng Ngon')).toBeInTheDocument();
    expect(screen.getByText('520 m')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Mở Maps' })).toHaveAttribute('href', place.mapsUrl);
    expect(screen.getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute('href', place.directionsUrl);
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
