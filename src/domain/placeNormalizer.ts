import {
  AMENITY_ORDER,
  type AmenityCategory,
  type Coordinate,
  type Place,
  type RawPlace,
  type SearchSettings,
} from './amenities';
import { calculateDistanceMeters } from './geo';

export type PlacesByCategory = Record<AmenityCategory, Place[]>;

export function buildMapsUrl(location: Coordinate, name: string) {
  const query = encodeURIComponent(`${name} ${location.lat},${location.lng}`);
  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export function buildDirectionsUrl(origin: Coordinate, destination: Coordinate) {
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}`;
}

export function normalizePlaces(rawPlaces: RawPlace[], center: Coordinate, settings: SearchSettings): Place[] {
  const radiusMeters = settings.radiusKm * 1000;
  const enabled = new Set(settings.enabledCategories);
  const counts = new Map<AmenityCategory, number>();

  return rawPlaces
    .filter((place) => enabled.has(place.category))
    .map((place) => ({
      ...place,
      distanceMeters: calculateDistanceMeters(center, place.location),
      mapsUrl: buildMapsUrl(place.location, place.name),
      directionsUrl: buildDirectionsUrl(center, place.location),
    }))
    .filter((place) => place.distanceMeters <= radiusMeters)
    .sort((a, b) => a.distanceMeters - b.distanceMeters)
    .filter((place) => {
      const currentCount = counts.get(place.category) ?? 0;
      if (currentCount >= settings.maxResultsPerCategory) {
        return false;
      }
      counts.set(place.category, currentCount + 1);
      return true;
    });
}

export function groupPlacesByCategory(places: Place[]): PlacesByCategory {
  return AMENITY_ORDER.reduce<PlacesByCategory>((groups, category) => {
    groups[category] = places.filter((place) => place.category === category);
    return groups;
  }, {} as PlacesByCategory);
}
