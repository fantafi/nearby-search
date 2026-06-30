import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Coordinate, Place } from '../domain/amenities';
import { loadGoogleMaps } from '../providers/googleMapsLoader';
import { MapView } from './MapView';

vi.mock('../providers/googleMapsLoader', () => ({
  loadGoogleMaps: vi.fn(),
}));

const mockLoadGoogleMaps = vi.mocked(loadGoogleMaps);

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

function createFakeGoogleMaps() {
  const listenerRemove = vi.fn();
  const markerSetMap = vi.fn();
  const markerClickHandlers: Array<() => void> = [];
  const markerAddListener = vi.fn((eventName: string, handler: () => void) => {
    if (eventName === 'click') {
      markerClickHandlers.push(handler);
    }
    return { remove: listenerRemove };
  });
  const mapFitBounds = vi.fn();
  const mapPanTo = vi.fn();
  const mapSetCenter = vi.fn();
  const boundsExtend = vi.fn();
  const mapConstructor = vi.fn(function MockMap() {
    return {
      fitBounds: mapFitBounds,
      panTo: mapPanTo,
      setCenter: mapSetCenter,
    };
  });
  const markerConstructor = vi.fn(() => ({
    addListener: markerAddListener,
    setMap: markerSetMap,
  }));
  const latLngBoundsConstructor = vi.fn(function MockLatLngBounds() {
    return {
      extend: boundsExtend,
    };
  });

  return {
    googleMaps: {
      maps: {
        LatLngBounds: latLngBoundsConstructor,
        Map: mapConstructor,
        Marker: markerConstructor,
        SymbolPath: { CIRCLE: 'circle' },
      },
    } as unknown as typeof google,
    boundsExtend,
    latLngBoundsConstructor,
    listenerRemove,
    mapConstructor,
    mapFitBounds,
    mapPanTo,
    mapSetCenter,
    markerClickHandlers,
    markerAddListener,
    markerConstructor,
    markerSetMap,
  };
}

afterEach(() => {
  vi.clearAllMocks();
  delete (window as typeof window & { gm_authFailure?: () => void }).gm_authFailure;
});

describe('MapView', () => {
  it('shows an empty prompt before search when no center exists', () => {
    render(
      <MapView
        apiKey=""
        center={null}
        places={[]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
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
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByText('Bản đồ minh hoạ')).toBeInTheDocument();
    expect(screen.getByTitle('Nhà hàng Ngon')).toHaveAttribute('type', 'button');
  });

  it('uses the atlas light fallback map palette', () => {
    const assignedBackgrounds: string[] = [];
    const backgroundDescriptor = Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype, 'background');

    if (!backgroundDescriptor?.get || !backgroundDescriptor.set) {
      throw new Error('CSSStyleDeclaration.background is not configurable in this test environment.');
    }

    Object.defineProperty(CSSStyleDeclaration.prototype, 'background', {
      configurable: true,
      enumerable: backgroundDescriptor.enumerable,
      get: function getBackground(this: CSSStyleDeclaration) {
        return backgroundDescriptor.get?.call(this);
      },
      set: function setBackground(this: CSSStyleDeclaration, value: string) {
        assignedBackgrounds.push(value);
        backgroundDescriptor.set?.call(this, value);
      },
    });

    try {
      render(
        <MapView
          apiKey=""
          center={center}
          places={[samplePlace]}
          radiusKm={5}
          selectedPlace={null}
          selectedPlaceId={null}
          onClearSelection={() => undefined}
          onSelectPlace={() => undefined}
        />,
      );
    } finally {
      Object.defineProperty(CSSStyleDeclaration.prototype, 'background', backgroundDescriptor);
    }

    const fallbackMap = screen.getByLabelText('Bản đồ minh hoạ');
    const inlineStyle = fallbackMap.getAttribute('style') ?? '';
    const fallbackBackground = assignedBackgrounds.find((background) => background.includes('linear-gradient(90deg'));

    expect(fallbackMap).toHaveStyle({ borderRadius: '18px', backgroundSize: '36px 36px, 36px 36px, 100% 100%' });
    expect(fallbackBackground).toContain('#f7fbff');
    expect(fallbackBackground).toContain('rgba(12, 139, 127, 0.12)');
    expect(fallbackBackground).toContain('rgba(47, 111, 228, 0.08)');
    expect(inlineStyle).not.toContain('--fallback-map-');
  });

  it('keeps fallback markers clear of the top map chrome', () => {
    const northernPlace: Place = {
      ...samplePlace,
      id: 'sample-food-north',
      name: 'Điểm phía bắc',
      location: { lat: center.lat + 0.02, lng: center.lng },
    };

    render(
      <MapView
        apiKey=""
        center={center}
        places={[northernPlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByTitle('Điểm phía bắc')).toHaveStyle({ top: '18%' });
  });

  it('shows fallback map count and radius chrome', () => {
    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    const summary = screen.getByRole('group', { name: 'Tóm tắt bản đồ' });
    expect(summary).toHaveTextContent('1 điểm');
    expect(summary).toHaveTextContent('5 km');
  });

  it('marks the selected fallback marker for assistive technology', () => {
    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.getByTitle('Nhà hàng Ngon')).toHaveAttribute('aria-pressed', 'true');
  });

  it('selects a fallback marker with its place', async () => {
    const user = userEvent.setup();
    const onSelectPlace = vi.fn();

    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={onSelectPlace}
      />,
    );

    await user.click(screen.getByTitle('Nhà hàng Ngon'));

    expect(onSelectPlace).toHaveBeenCalledWith(samplePlace);
  });

  it('does not render the selected place rail when no place is selected', () => {
    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
  });

  it('does not render the selected place rail when the selected marker id does not match', () => {
    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
  });

  it('renders a navigation-first selected place rail on the fallback map', () => {
    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    const rail = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });
    const directions = within(rail).getByRole('link', { name: 'Chỉ đường' });
    const maps = within(rail).getByRole('link', { name: 'Mở Maps' });

    expect(rail).toHaveTextContent('Nhà hàng Ngon');
    expect(rail).toHaveTextContent('520 m');
    expect(rail).toHaveTextContent('160 Pasteur');
    expect(directions).toHaveAttribute('href', samplePlace.directionsUrl);
    expect(directions).toHaveClass('bg-atlas-tealDark');
    expect(maps).toHaveAttribute('href', samplePlace.mapsUrl);
  });

  it('closes the selected place rail from its close control', async () => {
    const user = userEvent.setup();
    const onClearSelection = vi.fn();

    render(
      <MapView
        apiKey=""
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={onClearSelection}
        onSelectPlace={() => undefined}
      />,
    );

    const rail = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });
    await user.click(within(rail).getByRole('button', { name: 'Đóng chi tiết địa điểm' }));

    expect(onClearSelection).toHaveBeenCalledTimes(1);
  });

  it('renders the same selected place rail on the Google map path', async () => {
    const { googleMaps, mapConstructor } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    const rail = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });
    expect(within(rail).getByText('Nhà hàng Ngon')).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute(
      'href',
      samplePlace.directionsUrl,
    );
    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
  });

  it('fits Google map bounds around the searched center and visible places', async () => {
    const { boundsExtend, googleMaps, latLngBoundsConstructor, mapFitBounds, mapConstructor } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mapFitBounds).toHaveBeenCalledTimes(1));

    expect(latLngBoundsConstructor).toHaveBeenCalledTimes(1);
    expect(boundsExtend).toHaveBeenCalledWith(center);
    expect(boundsExtend).toHaveBeenCalledWith(samplePlace.location);
    expect(mapFitBounds).toHaveBeenCalledWith(expect.any(Object), 56);
  });

  it('centers Google map without bounds when no places are visible', async () => {
    const { googleMaps, latLngBoundsConstructor, mapConstructor, mapFitBounds, mapSetCenter } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mapSetCenter).toHaveBeenCalledWith(center));

    expect(latLngBoundsConstructor).not.toHaveBeenCalled();
    expect(mapFitBounds).not.toHaveBeenCalled();
  });

  it('pans Google map to the selected place without recreating the map instance', async () => {
    const { googleMaps, mapConstructor, mapPanTo } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    const { rerender } = render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));

    rerender(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(mapPanTo).toHaveBeenCalledWith(samplePlace.location));
    expect(mapConstructor).toHaveBeenCalledTimes(1);
  });

  it('pans to an already-selected Google place after the map loads', async () => {
    const { googleMaps, mapConstructor, mapPanTo } = createFakeGoogleMaps();
    let resolveGoogleMaps: (googleMaps: typeof google) => void = () => {
      throw new Error('Google Maps resolver was not initialized.');
    };
    const googleMapsPromise = new Promise<typeof google>((resolve) => {
      resolveGoogleMaps = resolve;
    });
    mockLoadGoogleMaps.mockReturnValue(googleMapsPromise);

    render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={samplePlace}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    expect(mapConstructor).not.toHaveBeenCalled();

    await act(async () => {
      resolveGoogleMaps(googleMaps);
      await googleMapsPromise;
    });

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(mapPanTo).toHaveBeenCalledWith(samplePlace.location));
    expect(mapConstructor).toHaveBeenCalledTimes(1);
  });

  it('selects a Google marker with its place', async () => {
    const { googleMaps, mapConstructor, markerClickHandlers } = createFakeGoogleMaps();
    const onSelectPlace = vi.fn();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={onSelectPlace}
      />,
    );

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
    await waitFor(() => expect(markerClickHandlers).toHaveLength(1));

    act(() => {
      markerClickHandlers[0]();
    });

    expect(onSelectPlace).toHaveBeenCalledWith(samplePlace);
  });

  it('falls back to the illustrative map when Google auth fails', async () => {
    mockLoadGoogleMaps.mockReturnValue(new Promise(() => undefined));

    render(
      <MapView
        apiKey="bad-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    act(() => {
      (window as typeof window & { gm_authFailure: () => void }).gm_authFailure();
    });

    expect(screen.getByText('Bản đồ minh hoạ')).toBeInTheDocument();
  });

  it('keeps the same Google map instance when only selection changes', async () => {
    const { googleMaps, mapConstructor, markerConstructor } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    const { rerender } = render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledTimes(1));
    expect(markerConstructor).toHaveBeenCalledTimes(2);

    rerender(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={samplePlace.id}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    await waitFor(() => expect(markerConstructor).toHaveBeenCalledTimes(4));
    expect(mockLoadGoogleMaps).toHaveBeenCalledTimes(1);
    expect(mapConstructor).toHaveBeenCalledTimes(1);
  });

  it('renders Google map chrome around a sized canvas', async () => {
    const { googleMaps, mapConstructor } = createFakeGoogleMaps();
    mockLoadGoogleMaps.mockResolvedValue(googleMaps);

    const { container } = render(
      <MapView
        apiKey="valid-key"
        center={center}
        places={[samplePlace]}
        radiusKm={5}
        selectedPlace={null}
        selectedPlaceId={null}
        onClearSelection={() => undefined}
        onSelectPlace={() => undefined}
      />,
    );

    const canvas = container.querySelector('.google-map-canvas');
    const toolbar = container.querySelector('.map-toolbar');
    const summary = screen.getByRole('group', { name: 'Tóm tắt bản đồ' });

    expect(canvas).toBeInstanceOf(HTMLDivElement);
    expect(canvas).toHaveStyle({ width: '100%', height: '100%' });
    expect(toolbar).toHaveStyle({ position: 'absolute' });
    expect(summary).toHaveTextContent('1 điểm');
    expect(summary).toHaveTextContent('5 km');

    await waitFor(() => expect(mapConstructor).toHaveBeenCalledWith(canvas, expect.any(Object)));
  });
});
