import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { ExternalLink, MapPinned, X } from 'lucide-react';
import { AMENITY_COLORS, type Coordinate, type Place } from '../domain/amenities';
import { formatDistance } from '../domain/geo';
import { loadGoogleMaps } from '../providers/googleMapsLoader';

type MapViewProps = {
  apiKey: string;
  center: Coordinate | null;
  places: Place[];
  radiusKm: number;
  selectedPlace?: Place | null;
  selectedPlaceId: string | null;
  onClearSelection?: () => void;
  onSelectPlace: (place: Place) => void;
};

type FallbackMarker = {
  place: Place;
  x: number;
  y: number;
};

const panelStyle: CSSProperties = {
  position: 'relative',
  minHeight: 360,
  overflow: 'hidden',
  border: '1px solid #dbe6ea',
  borderRadius: 18,
  background: '#f7f9fb',
  boxShadow: '0 18px 46px rgba(29, 42, 53, 0.13)',
};

const emptyPanelStyle: CSSProperties = {
  ...panelStyle,
  display: 'grid',
  placeItems: 'center',
  padding: 24,
  color: '#65717b',
  textAlign: 'center',
};

const fallbackPanelStyle: CSSProperties = {
  ...panelStyle,
  background:
    'linear-gradient(90deg, rgba(12, 139, 127, 0.12) 1px, transparent 1px), linear-gradient(rgba(47, 111, 228, 0.08) 1px, transparent 1px), linear-gradient(135deg, #eaf8f7, #f7fbff)',
  backgroundSize: '36px 36px, 36px 36px, 100% 100%',
};

const mapCanvasStyle: CSSProperties = {
  ...panelStyle,
  width: '100%',
};

const googleMapCanvasStyle: CSSProperties = {
  position: 'absolute',
  inset: 0,
  width: '100%',
  height: '100%',
};

const mapToolbarStyle: CSSProperties = {
  position: 'absolute',
  top: 14,
  left: 14,
  right: 14,
  zIndex: 3,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
  pointerEvents: 'none',
};

const centerMarkerStyle: CSSProperties = {
  position: 'absolute',
  left: '50%',
  top: '50%',
  width: 18,
  height: 18,
  borderRadius: '50%',
  background: '#172026',
  border: '3px solid #ffffff',
  boxShadow: '0 10px 24px rgba(23, 32, 38, 0.24)',
  transform: 'translate(-50%, -50%)',
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function formatPointCount(count: number) {
  return `${count} điểm`;
}

function buildFallbackMarkers(center: Coordinate, places: Place[]): FallbackMarker[] {
  return places.map((place, index) => {
    const jitterX = ((index % 3) - 1) * 3;
    const jitterY = (Math.floor(index / 3) % 3) * 3;

    return {
      place,
      x: clamp(50 + (place.location.lng - center.lng) * 8000 + jitterX, 10, 90),
      y: clamp(50 - (place.location.lat - center.lat) * 8000 + jitterY, 18, 90),
    };
  });
}

function buildGoogleMarkerIcon(googleMaps: typeof google, color: string, isSelected: boolean): google.maps.Symbol {
  return {
    path: googleMaps.maps.SymbolPath.CIRCLE,
    fillColor: color,
    fillOpacity: 0.95,
    scale: isSelected ? 9 : 7,
    strokeColor: '#ffffff',
    strokeWeight: isSelected ? 3 : 2,
  };
}

function fitGoogleMapToPlaces(
  googleMaps: typeof google,
  map: google.maps.Map,
  center: Coordinate,
  places: Place[],
) {
  if (places.length === 0) {
    map.setCenter?.(center);
    return;
  }

  const bounds = new googleMaps.maps.LatLngBounds();
  bounds.extend(center);
  places.forEach((place) => bounds.extend(place.location));
  map.fitBounds(bounds, 56);
}

type SelectedPlaceRailProps = {
  place: Place;
  onClearSelection: () => void;
};

function SelectedPlaceRail({ place, onClearSelection }: SelectedPlaceRailProps) {
  return (
    <aside
      aria-label="Chi tiết địa điểm đã chọn"
      className="map-detail-rail absolute bottom-3 left-3 right-3 z-[4] max-h-[45%] overflow-auto rounded-atlas-lg border border-atlas-line bg-white/95 p-3 text-atlas-ink shadow-atlas backdrop-blur md:bottom-auto md:left-auto md:right-4 md:top-20 md:w-[min(280px,calc(100%-2rem))] md:max-h-[calc(100%-7rem)]"
    >
      <div className="mb-2 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-black text-atlas-tealDark">{formatDistance(place.distanceMeters)}</p>
          <h2 className="m-0 mt-1 text-base font-black leading-5 text-atlas-ink">{place.name}</h2>
        </div>
        <button
          type="button"
          aria-label="Đóng chi tiết địa điểm"
          className="grid size-8 shrink-0 place-items-center rounded-atlas border border-atlas-line bg-white text-atlas-muted transition hover:border-atlas-teal hover:text-atlas-tealDark"
          onClick={onClearSelection}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <p className="mb-3 text-sm font-semibold leading-5 text-atlas-muted">{place.address}</p>

      <div className="grid gap-2">
        <a
          href={place.directionsUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Chỉ đường"
          title="Chỉ đường"
          className="flex min-h-10 items-center justify-center gap-2 rounded-atlas bg-atlas-tealDark px-3 py-2 text-sm font-black text-white shadow-atlas-soft transition hover:bg-atlas-ink"
        >
          <MapPinned size={16} aria-hidden="true" />
          <span>Chỉ đường</span>
        </a>
        <a
          href={place.mapsUrl}
          target="_blank"
          rel="noreferrer"
          aria-label="Mở Maps"
          title="Mở Maps"
          className="flex min-h-9 items-center justify-center gap-2 rounded-atlas border border-atlas-line bg-white px-3 py-2 text-sm font-black text-atlas-muted transition hover:border-atlas-teal hover:text-atlas-tealDark"
        >
          <ExternalLink size={15} aria-hidden="true" />
          <span>Mở Maps</span>
        </a>
      </div>
    </aside>
  );
}

export function MapView({
  apiKey,
  center,
  places,
  radiusKm,
  selectedPlace = null,
  selectedPlaceId,
  onClearSelection = () => undefined,
  onSelectPlace,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleApiRef = useRef<typeof google | null>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const activeApiKeyRef = useRef<string | null>(null);
  const [googleMapsFailed, setGoogleMapsFailed] = useState(false);
  const [googleMapReadyVersion, setGoogleMapReadyVersion] = useState(0);
  const hasApiKey = apiKey.trim().length > 0;
  const selectedPlaceRail =
    selectedPlace && selectedPlace.id === selectedPlaceId ? (
      <SelectedPlaceRail place={selectedPlace} onClearSelection={onClearSelection} />
    ) : null;

  const fallbackMarkers = useMemo(() => {
    if (!center) {
      return [];
    }

    return buildFallbackMarkers(center, places);
  }, [center, places]);

  useEffect(() => {
    if (!hasApiKey) {
      return undefined;
    }

    const windowWithAuthCallback = window as typeof window & { gm_authFailure?: () => void };
    const previousAuthFailure = windowWithAuthCallback.gm_authFailure;
    const handleAuthFailure = () => {
      setGoogleMapsFailed(true);
      previousAuthFailure?.();
    };

    windowWithAuthCallback.gm_authFailure = handleAuthFailure;

    return () => {
      if (windowWithAuthCallback.gm_authFailure === handleAuthFailure) {
        if (previousAuthFailure) {
          windowWithAuthCallback.gm_authFailure = previousAuthFailure;
        } else {
          delete windowWithAuthCallback.gm_authFailure;
        }
      }
    };
  }, [hasApiKey]);

  useEffect(() => {
    setGoogleMapsFailed(false);
    googleApiRef.current = null;
    googleMapRef.current = null;
    activeApiKeyRef.current = null;
    setGoogleMapReadyVersion((version) => version + 1);
  }, [apiKey, center?.lat, center?.lng]);

  useEffect(() => {
    if (!center || !hasApiKey || googleMapsFailed || !mapRef.current) {
      return undefined;
    }

    const currentCenter = center;
    let isMounted = true;

    async function createGoogleMap() {
      try {
        if (activeApiKeyRef.current !== apiKey) {
          googleApiRef.current = null;
          googleMapRef.current = null;
          activeApiKeyRef.current = apiKey;
        }

        const googleMaps = googleApiRef.current ?? (await loadGoogleMaps(apiKey));
        if (!isMounted || !mapRef.current) {
          return;
        }

        if (
          !googleMaps.maps?.LatLngBounds ||
          !googleMaps.maps?.Map ||
          !googleMaps.maps?.Marker ||
          !googleMaps.maps?.SymbolPath
        ) {
          setGoogleMapsFailed(true);
          return;
        }

        googleApiRef.current = googleMaps;

        if (googleMapRef.current) {
          googleMapRef.current.setCenter?.(currentCenter);
        } else {
          googleMapRef.current = new googleMaps.maps.Map(mapRef.current, {
            center: currentCenter,
            zoom: 15,
            disableDefaultUI: true,
            zoomControl: true,
            fullscreenControl: true,
            clickableIcons: false,
          });
        }

        setGoogleMapReadyVersion((version) => version + 1);
      } catch {
        if (isMounted) {
          setGoogleMapsFailed(true);
        }
      }
    }

    void createGoogleMap();

    return () => {
      isMounted = false;
    };
  }, [apiKey, center, googleMapsFailed, hasApiKey]);

  useEffect(() => {
    const googleMaps = googleApiRef.current;
    const map = googleMapRef.current;

    if (!center || !hasApiKey || googleMapsFailed || !googleMaps || !map) {
      return;
    }

    fitGoogleMapToPlaces(googleMaps, map, center, places);
  }, [center, googleMapReadyVersion, googleMapsFailed, hasApiKey, places]);

  useEffect(() => {
    const map = googleMapRef.current;

    if (!center || !hasApiKey || googleMapsFailed || !map || !selectedPlace || selectedPlace.id !== selectedPlaceId) {
      return;
    }

    map.panTo?.(selectedPlace.location);
  }, [center, googleMapReadyVersion, googleMapsFailed, hasApiKey, selectedPlace, selectedPlaceId]);

  useEffect(() => {
    const googleMaps = googleApiRef.current;
    const map = googleMapRef.current;

    if (!center || !hasApiKey || googleMapsFailed || !googleMaps || !map) {
      return undefined;
    }

    const markers: google.maps.Marker[] = [];
    const listeners: google.maps.MapsEventListener[] = [];

    markers.push(
      new googleMaps.maps.Marker({
        map,
        position: center,
        title: 'Vị trí đã tìm',
        zIndex: 20,
      }),
    );

    places.forEach((place) => {
      const isSelected = selectedPlaceId === place.id;
      const marker = new googleMaps.maps.Marker({
        map,
        position: place.location,
        title: place.name,
        icon: buildGoogleMarkerIcon(googleMaps, AMENITY_COLORS[place.category], isSelected),
        zIndex: isSelected ? 30 : 10,
      });

      listeners.push(marker.addListener('click', () => onSelectPlace(place)));
      markers.push(marker);
    });

    return () => {
      listeners.forEach((listener) => listener.remove());
      markers.forEach((marker) => marker.setMap(null));
    };
  }, [center, googleMapReadyVersion, googleMapsFailed, hasApiKey, onSelectPlace, places, selectedPlaceId]);

  if (!center) {
    return (
      <section
        aria-label="Bản đồ khu vực"
        className="grid h-full min-h-[360px] place-items-center p-6 text-center"
        style={emptyPanelStyle}
      >
        <p className="text-sm font-bold text-atlas-muted">Nhập địa chỉ để xem bản đồ khu vực.</p>
      </section>
    );
  }

  if (hasApiKey && !googleMapsFailed) {
    return (
      <section aria-label="Bản đồ khu vực" className="relative h-full min-h-[360px]" style={mapCanvasStyle}>
        <div ref={mapRef} className="google-map-canvas absolute inset-0 size-full" style={googleMapCanvasStyle} />
        <div className="map-toolbar" style={mapToolbarStyle}>
          <p className="rounded-full bg-white/90 px-3 py-2 text-xs font-black text-atlas-ink shadow-atlas-soft backdrop-blur">
            Google Map
          </p>
          <div
            className="flex gap-2 rounded-full bg-white/90 px-3 py-2 text-xs font-black text-atlas-ink shadow-atlas-soft backdrop-blur"
            role="group"
            aria-label="Tóm tắt bản đồ"
          >
            <span>{formatPointCount(places.length)}</span>
            <span>{radiusKm} km</span>
          </div>
        </div>
        {selectedPlaceRail}
      </section>
    );
  }

  return (
    <section aria-label="Bản đồ minh hoạ" className="relative h-full min-h-[360px]" style={fallbackPanelStyle}>
      <div className="map-toolbar" style={mapToolbarStyle}>
        <p className="rounded-full bg-white/90 px-3 py-2 text-xs font-black text-atlas-ink shadow-atlas-soft backdrop-blur">
          Bản đồ minh hoạ
        </p>
        <div
          className="flex gap-2 rounded-full bg-white/90 px-3 py-2 text-xs font-black text-atlas-ink shadow-atlas-soft backdrop-blur"
          role="group"
          aria-label="Tóm tắt bản đồ"
        >
          <span>{formatPointCount(places.length)}</span>
          <span>{radiusKm} km</span>
        </div>
      </div>
      <span className="fallback-center-marker" title="Vị trí đã tìm" style={centerMarkerStyle} />
      {fallbackMarkers.map(({ place, x, y }) => {
        const isSelected = selectedPlaceId === place.id;

        return (
          <button
            key={place.id}
            type="button"
            title={place.name}
            aria-label={`Chọn ${place.name}`}
            aria-pressed={isSelected}
            className="fallback-place-marker absolute z-[1] grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full shadow-atlas transition hover:scale-110"
            onClick={() => onSelectPlace(place)}
            style={{
              left: `${x}%`,
              top: `${y}%`,
              width: isSelected ? 20 : 16,
              height: isSelected ? 20 : 16,
              padding: 0,
              borderRadius: '50%',
              border: isSelected ? '3px solid #172026' : '2px solid #ffffff',
              background: AMENITY_COLORS[place.category],
              boxShadow: '0 10px 22px rgba(23, 32, 38, 0.22)',
              cursor: 'pointer',
              transform: 'translate(-50%, -50%)',
            }}
          />
        );
      })}
      {selectedPlaceRail}
    </section>
  );
}
