import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from './amenities';
import { buildDirectionsUrl, buildMapsUrl, groupPlacesByCategory, normalizePlaces } from './placeNormalizer';

const center = { lat: 10.776889, lng: 106.700806 };

describe('placeNormalizer', () => {
  it('normalizes, filters by enabled category, radius, and result limit', () => {
    const places = normalizePlaces(
      [
        {
          id: 'school-1',
          name: 'Trường A',
          category: 'school',
          address: '1 Nguyễn Huệ',
          location: { lat: 10.777, lng: 106.701 },
          source: 'sample',
        },
        {
          id: 'park-1',
          name: 'Công viên gần',
          category: 'park',
          address: 'Gần trung tâm',
          location: { lat: 10.77695, lng: 106.7009 },
          source: 'sample',
        },
        {
          id: 'school-2',
          name: 'Trường B',
          category: 'school',
          address: '3 Đồng Khởi',
          location: { lat: 10.7775, lng: 106.7015 },
          source: 'sample',
        },
        {
          id: 'food-1',
          name: 'Quán ăn',
          category: 'food',
          address: '2 Lê Lợi',
          location: { lat: 10.778, lng: 106.702 },
          source: 'sample',
        },
        {
          id: 'food-2',
          name: 'Quán ăn xa',
          category: 'food',
          address: 'Xa trung tâm',
          location: { lat: 10.9, lng: 106.9 },
          source: 'sample',
        },
      ],
      center,
      {
        ...DEFAULT_SETTINGS,
        radiusKm: 5,
        maxResultsPerCategory: 1,
        enabledCategories: ['school', 'food'],
      },
    );

    expect(places.map((place) => place.id)).toEqual(['school-1', 'food-1']);
    expect(places[0].distanceMeters).toBeLessThan(places[1].distanceMeters);
  });

  it('groups places by category', () => {
    const places = normalizePlaces(
      [
        {
          id: 'school-1',
          name: 'Trường A',
          category: 'school',
          address: '1 Nguyễn Huệ',
          location: { lat: 10.777, lng: 106.701 },
          source: 'sample',
        },
      ],
      center,
      DEFAULT_SETTINGS,
    );

    const grouped = groupPlacesByCategory(places);

    expect(grouped.school).toHaveLength(1);
    expect(grouped.market).toHaveLength(0);
  });

  it('builds Google Maps and directions URLs', () => {
    expect(buildMapsUrl({ lat: 10.777, lng: 106.701 }, 'Trường A')).toContain(
      'https://www.google.com/maps/search/',
    );
    expect(buildDirectionsUrl(center, { lat: 10.777, lng: 106.701 })).toContain(
      'https://www.google.com/maps/dir/',
    );
  });
});
