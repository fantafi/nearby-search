import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { AMENITY_COLORS, type Coordinate, type Place } from '../domain/amenities';
import { loadGoogleMaps } from '../providers/googleMapsLoader';

type MapViewProps = {
  apiKey: string;
  center: Coordinate | null;
  places: Place[];
  radiusKm: number;
  selectedPlaceId: string | null;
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
  border: '1px solid #cbd5e1',
  borderRadius: 8,
  background: '#e2e8f0',
};

const emptyPanelStyle: CSSProperties = {
  ...panelStyle,
  display: 'grid',
  placeItems: 'center',
  padding: 24,
  color: '#475569',
  textAlign: 'center',
};

const fallbackPanelStyle: CSSProperties = {
  ...panelStyle,
  background:
    'linear-gradient(90deg, rgba(148, 163, 184, 0.22) 1px, transparent 1px), linear-gradient(rgba(148, 163, 184, 0.22) 1px, transparent 1px), #f8fafc',
  backgroundSize: '44px 44px',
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
  zIndex: 2,
  display: 'flex',
  alignItems: 'flex-start',
  justifyContent: 'space-between',
  gap: 12,
  pointerEvents: 'none',
};

const fallbackLabelStyle: CSSProperties = {
  margin: 0,
  padding: '6px 10px',
  borderRadius: 999,
  background: 'rgba(255, 255, 255, 0.92)',
  color: '#0f172a',
  fontSize: 13,
  fontWeight: 700,
  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
};

const mapPillsStyle: CSSProperties = {
  display: 'flex',
  flexWrap: 'wrap',
  justifyContent: 'flex-end',
  gap: 8,
};

const mapPillStyle: CSSProperties = {
  padding: '6px 10px',
  borderRadius: 999,
  background: 'rgba(255, 255, 255, 0.92)',
  color: '#0f172a',
  fontSize: 13,
  fontWeight: 700,
  lineHeight: 1.2,
  boxShadow: '0 8px 20px rgba(15, 23, 42, 0.12)',
};

const centerMarkerStyle: CSSProperties = {
  position: 'absolute',
  left: '50%',
  top: '50%',
  width: 18,
  height: 18,
  borderRadius: '50%',
  background: '#0f172a',
  border: '3px solid #ffffff',
  boxShadow: '0 8px 18px rgba(15, 23, 42, 0.25)',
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
      y: clamp(50 - (place.location.lat - center.lat) * 8000 + jitterY, 10, 90),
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

export function MapView({ apiKey, center, places, radiusKm, selectedPlaceId, onSelectPlace }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const googleApiRef = useRef<typeof google | null>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const activeApiKeyRef = useRef<string | null>(null);
  const [googleMapsFailed, setGoogleMapsFailed] = useState(false);
  const [googleMapReadyVersion, setGoogleMapReadyVersion] = useState(0);
  const hasApiKey = apiKey.trim().length > 0;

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

        if (!googleMaps.maps?.Map || !googleMaps.maps?.Marker || !googleMaps.maps?.SymbolPath) {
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
      <section aria-label="Bản đồ khu vực" className="map-view map-view-empty" style={emptyPanelStyle}>
        <p>Nhập địa chỉ để xem bản đồ khu vực.</p>
      </section>
    );
  }

  if (hasApiKey && !googleMapsFailed) {
    return (
      <section aria-label="Bản đồ khu vực" className="map-view map-view-google" style={mapCanvasStyle}>
        <div ref={mapRef} className="google-map-canvas" style={googleMapCanvasStyle} />
        <div className="map-toolbar" style={mapToolbarStyle}>
          <p style={fallbackLabelStyle}>Google Map</p>
          <div className="map-pills" role="group" aria-label="Tóm tắt bản đồ" style={mapPillsStyle}>
            <span style={mapPillStyle}>{formatPointCount(places.length)}</span>
            <span style={mapPillStyle}>{radiusKm} km</span>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section aria-label="Bản đồ minh hoạ" className="map-view map-view-fallback" style={fallbackPanelStyle}>
      <div className="map-toolbar" style={mapToolbarStyle}>
        <p style={fallbackLabelStyle}>Bản đồ minh hoạ</p>
        <div className="map-pills" role="group" aria-label="Tóm tắt bản đồ" style={mapPillsStyle}>
          <span style={mapPillStyle}>{formatPointCount(places.length)}</span>
          <span style={mapPillStyle}>{radiusKm} km</span>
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
            className={`fallback-place-marker ${isSelected ? 'is-selected' : ''}`}
            onClick={() => onSelectPlace(place)}
            style={{
              position: 'absolute',
              left: `${x}%`,
              top: `${y}%`,
              width: isSelected ? 20 : 16,
              height: isSelected ? 20 : 16,
              padding: 0,
              borderRadius: '50%',
              border: isSelected ? '3px solid #0f172a' : '2px solid #ffffff',
              background: AMENITY_COLORS[place.category],
              boxShadow: '0 10px 20px rgba(15, 23, 42, 0.22)',
              cursor: 'pointer',
              transform: 'translate(-50%, -50%)',
            }}
          />
        );
      })}
    </section>
  );
}
