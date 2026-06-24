import {
  AMENITY_ORDER,
  type AmenityCategory,
  type Coordinate,
  type RawPlace,
  type SearchSettings,
} from '../domain/amenities';
import { normalizePlaces } from '../domain/placeNormalizer';
import { loadGoogleMaps } from './googleMapsLoader';
import { PlaceProviderError, type PlaceProvider, type PlaceSearchResult } from './placeProvider';

const GOOGLE_TYPES: Record<AmenityCategory, string[]> = {
  school: ['school'],
  market: ['supermarket', 'grocery_or_supermarket'],
  hospital: ['hospital'],
  park: ['park'],
  food: ['restaurant'],
};

function statusToReason(status: string): PlaceProviderError['reason'] {
  if (status === 'OVER_QUERY_LIMIT') {
    return 'quota';
  }
  if (status === 'REQUEST_DENIED') {
    return 'permission';
  }
  return 'network';
}

function geocodeStatusToReason(status: string): PlaceProviderError['reason'] {
  if (status === 'ZERO_RESULTS') {
    return 'geocode-failed';
  }
  return statusToReason(status);
}

export class GooglePlaceProvider implements PlaceProvider {
  constructor(private readonly apiKey: string | undefined) {}

  async search(address: string, settings: SearchSettings): Promise<PlaceSearchResult> {
    if (!this.apiKey) {
      throw new PlaceProviderError('Missing Google Maps API key', 'missing-key');
    }

    let google: typeof window.google;
    try {
      google = await loadGoogleMaps(this.apiKey);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Google Maps failed to load';
      throw new PlaceProviderError(message, 'network');
    }

    const center = await this.geocodeAddress(google, address);
    const rawPlaces = await this.searchNearby(google, center, settings);

    return {
      center,
      places: normalizePlaces(rawPlaces, center, settings),
      usedFallback: false,
    };
  }

  private geocodeAddress(google: typeof window.google, address: string): Promise<Coordinate> {
    const geocoder = new google.maps.Geocoder();

    return new Promise((resolve, reject) => {
      geocoder.geocode({ address, region: 'VN' }, (results, status) => {
        const location = results?.[0]?.geometry?.location;
        if (status !== 'OK') {
          reject(new PlaceProviderError(`Google Geocoder error: ${status}`, geocodeStatusToReason(String(status))));
          return;
        }

        if (!location) {
          reject(new PlaceProviderError('Không xác định được địa chỉ này', 'geocode-failed'));
          return;
        }

        resolve({ lat: location.lat(), lng: location.lng() });
      });
    });
  }

  private async searchNearby(
    google: typeof window.google,
    center: Coordinate,
    settings: SearchSettings,
  ): Promise<RawPlace[]> {
    const service = new google.maps.places.PlacesService(document.createElement('div'));
    const enabled = new Set(settings.enabledCategories);
    const categories = AMENITY_ORDER.filter((category) => enabled.has(category));
    const results = await Promise.all(
      categories.flatMap((category) =>
        GOOGLE_TYPES[category].map((type) =>
          this.nearbySearch(google, service, center, settings.radiusKm, category, type),
        ),
      ),
    );

    return results.flat();
  }

  private nearbySearch(
    google: typeof window.google,
    service: google.maps.places.PlacesService,
    center: Coordinate,
    radiusKm: number,
    category: AmenityCategory,
    type: string,
  ): Promise<RawPlace[]> {
    return new Promise((resolve, reject) => {
      service.nearbySearch(
        {
          location: center,
          radius: radiusKm * 1000,
          type,
        },
        (results, status) => {
          if (status === google.maps.places.PlacesServiceStatus.ZERO_RESULTS) {
            resolve([]);
            return;
          }

          if (status !== google.maps.places.PlacesServiceStatus.OK) {
            reject(new PlaceProviderError(`Google Places error: ${status}`, statusToReason(String(status))));
            return;
          }

          resolve(
            (results ?? [])
              .filter((place) => place.geometry?.location)
              .map((place, index) => ({
                id: place.place_id ?? `${category}-${type}-${index}`,
                name: place.name ?? 'Địa điểm chưa có tên',
                category,
                address: place.vicinity ?? place.formatted_address ?? 'Chưa có địa chỉ',
                location: {
                  lat: place.geometry!.location!.lat(),
                  lng: place.geometry!.location!.lng(),
                },
                source: 'google' as const,
              })),
          );
        },
      );
    });
  }
}
