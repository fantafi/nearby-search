import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../domain/amenities';
import { GooglePlaceProvider } from './googlePlaceProvider';
import { PlaceProviderError } from './placeProvider';

const { loadGoogleMapsMock } = vi.hoisted(() => ({
  loadGoogleMapsMock: vi.fn(),
}));

vi.mock('./googleMapsLoader', () => ({
  loadGoogleMaps: (...args: unknown[]) => loadGoogleMapsMock(...args),
}));

describe('GooglePlaceProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('throws a missing-key error when no API key exists', async () => {
    const provider = new GooglePlaceProvider('');

    await expect(provider.search('Quận 1', DEFAULT_SETTINGS)).rejects.toMatchObject({
      reason: 'missing-key',
    });
  });

  it('normalizes geocoding and nearby search results', async () => {
    const geocode = vi.fn((_request, callback) => {
      callback(
        [
          {
            geometry: {
              location: {
                lat: () => 10.776889,
                lng: () => 106.700806,
              },
            },
          },
        ],
        'OK',
      );
    });
    const nearbySearch = vi.fn((_request, callback) => {
      callback(
        [
          {
            place_id: 'google-school-1',
            name: 'Trường Google',
            vicinity: '1 Nguyễn Huệ',
            geometry: {
              location: {
                lat: () => 10.777,
                lng: () => 106.701,
              },
            },
          },
        ],
        'OK',
      );
    });

    loadGoogleMapsMock.mockResolvedValue({
      maps: {
        Geocoder: vi.fn(() => ({ geocode })),
        places: {
          PlacesService: vi.fn(() => ({ nearbySearch })),
          PlacesServiceStatus: {
            OK: 'OK',
            ZERO_RESULTS: 'ZERO_RESULTS',
          },
        },
      },
    });

    const provider = new GooglePlaceProvider('key');
    const result = await provider.search('Quận 1', {
      ...DEFAULT_SETTINGS,
      enabledCategories: ['school'],
    });

    expect(result.usedFallback).toBe(false);
    expect(result.center).toEqual({ lat: 10.776889, lng: 106.700806 });
    expect(result.places[0]).toMatchObject({
      id: 'google-school-1',
      name: 'Trường Google',
      category: 'school',
      source: 'google',
    });
    expect(geocode).toHaveBeenCalledWith({ address: 'Quận 1', region: 'VN' }, expect.any(Function));
    expect(nearbySearch).toHaveBeenCalledWith(
      {
        location: { lat: 10.776889, lng: 106.700806 },
        radius: 5000,
        type: 'school',
      },
      expect.any(Function),
    );
  });

  it('throws geocode-failed when Google cannot resolve the address', async () => {
    loadGoogleMapsMock.mockResolvedValue({
      maps: {
        Geocoder: vi.fn(() => ({
          geocode: vi.fn((_request, callback) => callback([], 'ZERO_RESULTS')),
        })),
        places: {
          PlacesService: vi.fn(),
          PlacesServiceStatus: {
            OK: 'OK',
            ZERO_RESULTS: 'ZERO_RESULTS',
          },
        },
      },
    });

    const provider = new GooglePlaceProvider('key');

    await expect(provider.search('unknown', DEFAULT_SETTINGS)).rejects.toMatchObject({
      reason: 'geocode-failed',
    });
  });

  it('wraps loader failures as network provider errors', async () => {
    loadGoogleMapsMock.mockRejectedValue(new Error('Google script failed'));

    const provider = new GooglePlaceProvider('key');

    await expect(provider.search('Quận 1', DEFAULT_SETTINGS)).rejects.toMatchObject({
      name: 'PlaceProviderError',
      reason: 'network',
    });
  });

  it.each([
    ['OVER_QUERY_LIMIT', 'quota'],
    ['REQUEST_DENIED', 'permission'],
    ['UNKNOWN_ERROR', 'network'],
    ['ERROR', 'network'],
  ])('maps geocoder %s to %s', async (status, reason) => {
    loadGoogleMapsMock.mockResolvedValue({
      maps: {
        Geocoder: vi.fn(() => ({
          geocode: vi.fn((_request, callback) => callback([], status)),
        })),
        places: {
          PlacesService: vi.fn(),
          PlacesServiceStatus: {
            OK: 'OK',
            ZERO_RESULTS: 'ZERO_RESULTS',
          },
        },
      },
    });

    const provider = new GooglePlaceProvider('key');

    await expect(provider.search('Quận 1', DEFAULT_SETTINGS)).rejects.toMatchObject({
      reason,
    });
  });

  it.each([
    ['OVER_QUERY_LIMIT', 'quota'],
    ['REQUEST_DENIED', 'permission'],
    ['UNKNOWN_ERROR', 'network'],
  ])('maps nearby search %s to %s', async (status, reason) => {
    loadGoogleMapsMock.mockResolvedValue({
      maps: {
        Geocoder: vi.fn(() => ({
          geocode: vi.fn((_request, callback) =>
            callback(
              [
                {
                  geometry: {
                    location: {
                      lat: () => 10.776889,
                      lng: () => 106.700806,
                    },
                  },
                },
              ],
              'OK',
            ),
          ),
        })),
        places: {
          PlacesService: vi.fn(() => ({
            nearbySearch: vi.fn((_request, callback) => callback([], status)),
          })),
          PlacesServiceStatus: {
            OK: 'OK',
            ZERO_RESULTS: 'ZERO_RESULTS',
          },
        },
      },
    });

    const provider = new GooglePlaceProvider('key');

    await expect(
      provider.search('Quận 1', {
        ...DEFAULT_SETTINGS,
        enabledCategories: ['school'],
      }),
    ).rejects.toMatchObject({
      reason,
    });
  });
});
