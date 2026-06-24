import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Coordinate, Place } from '../domain/amenities';
import { MapView } from './MapView';

const center: Coordinate = { lat: 10.776889, lng: 106.700806 };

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

describe('MapView', () => {
  it('shows an empty prompt before search when no center exists', () => {
    render(
      <MapView
        apiKey=""
        center={null}
        places={[]}
        selectedPlaceId={null}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByLabelText('Bản đồ khu vực')).toBeInTheDocument();
    expect(screen.getByText('Nhập địa chỉ để xem bản đồ khu vực.')).toBeInTheDocument();
  });

  it('renders a fallback map without an API key and shows a place marker button', () => {
    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        selectedPlaceId={null}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByText('Bản đồ minh hoạ')).toBeInTheDocument();
    expect(screen.getByTitle('Nhà hàng Ngon')).toHaveAttribute('type', 'button');
  });

  it('selects a fallback marker with its place', async () => {
    const user = userEvent.setup();
    const onSelectPlace = vi.fn();

    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        selectedPlaceId={null}
        onSelectPlace={onSelectPlace}
      />,
    );

    await user.click(screen.getByTitle('Nhà hàng Ngon'));

    expect(onSelectPlace).toHaveBeenCalledWith(samplePlace);
  });
});
