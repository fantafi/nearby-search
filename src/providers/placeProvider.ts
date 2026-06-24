import type { Coordinate, Place, SearchSettings } from '../domain/amenities';

export type PlaceSearchResult = {
  center: Coordinate;
  places: Place[];
  usedFallback: boolean;
  message?: string;
};

export interface PlaceProvider {
  search(address: string, settings: SearchSettings): Promise<PlaceSearchResult>;
}

export class PlaceProviderError extends Error {
  constructor(
    message: string,
    public readonly reason: 'missing-key' | 'geocode-failed' | 'quota' | 'permission' | 'network',
  ) {
    super(message);
    this.name = 'PlaceProviderError';
  }
}
