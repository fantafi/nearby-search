import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../domain/amenities';
import { SamplePlaceProvider } from './sampleProvider';

describe('SamplePlaceProvider', () => {
  it('returns normalized sample results and fallback metadata', async () => {
    const provider = new SamplePlaceProvider();

    const result = await provider.search('Dinh Độc Lập, Quận 1', DEFAULT_SETTINGS);

    expect(result.center).toEqual({ lat: 10.776889, lng: 106.700806 });
    expect(result.places.length).toBeGreaterThan(0);
    expect(result.usedFallback).toBe(true);
    expect(result.message).toBe('Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API');
  });

  it('respects enabled categories and per-category limits', async () => {
    const provider = new SamplePlaceProvider();

    const result = await provider.search('Quận 1', {
      radiusKm: 5,
      maxResultsPerCategory: 1,
      enabledCategories: ['park'],
    });

    expect(result.places).toHaveLength(1);
    expect(result.places[0].category).toBe('park');
  });
});
