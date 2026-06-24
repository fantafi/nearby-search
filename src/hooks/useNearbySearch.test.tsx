import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Place } from '../domain/amenities';
import { PlaceProviderError, type PlaceProvider } from '../providers/placeProvider';
import { useNearbySearch } from './useNearbySearch';

const center = { lat: 10.776889, lng: 106.700806 };
const place: Place = {
  id: 'sample-park-1',
  name: 'Công viên 30/4',
  category: 'park',
  address: 'Lê Duẩn',
  location: { lat: 10.779783, lng: 106.699018 },
  distanceMeters: 350,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=park',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&origin=10,106&destination=10,106',
  source: 'sample',
};

describe('useNearbySearch', () => {
  it('validates empty address', async () => {
    const googleProvider: PlaceProvider = { search: vi.fn() };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('');
    });

    expect(result.current.error).toBe('Vui lòng nhập địa chỉ.');
    expect(googleProvider.search).not.toHaveBeenCalled();
  });

  it('uses the Google provider first when it succeeds', async () => {
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockResolvedValue({ center, places: [place], usedFallback: false }),
    };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('Dinh Độc Lập');
    });

    expect(result.current.center).toEqual(center);
    expect(result.current.places).toEqual([place]);
    expect(result.current.usedFallback).toBe(false);
    expect(sampleProvider.search).not.toHaveBeenCalled();
  });

  it('falls back to sample provider on Google configuration errors', async () => {
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockRejectedValue(new PlaceProviderError('Missing key', 'missing-key')),
    };
    const sampleProvider: PlaceProvider = {
      search: vi.fn().mockResolvedValue({
        center,
        places: [place],
        usedFallback: true,
        message: 'Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API',
      }),
    };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('Dinh Độc Lập');
    });

    expect(result.current.usedFallback).toBe(true);
    expect(result.current.notice).toBe('Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API');
  });

  it('updates settings without triggering a search', () => {
    const googleProvider: PlaceProvider = { search: vi.fn() };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    act(() => {
      result.current.updateSettings({ ...DEFAULT_SETTINGS, radiusKm: 3 });
    });

    expect(result.current.settings.radiusKm).toBe(3);
    expect(googleProvider.search).not.toHaveBeenCalled();
  });
});
