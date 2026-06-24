import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type Place } from '../domain/amenities';
import { PlaceProviderError, type PlaceProvider, type PlaceSearchResult } from '../providers/placeProvider';
import { useNearbySearch } from './useNearbySearch';

const center = { lat: 10.776889, lng: 106.700806 };
const alternateCenter = { lat: 10.782629, lng: 106.695402 };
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
const alternatePlace: Place = {
  id: 'google-food-1',
  name: 'Nhà hàng B',
  category: 'food',
  address: 'Nguyễn Huệ',
  location: { lat: 10.782, lng: 106.696 },
  distanceMeters: 250,
  mapsUrl: 'https://www.google.com/maps/search/?api=1&query=food',
  directionsUrl: 'https://www.google.com/maps/dir/?api=1&origin=10,106&destination=10,106',
  source: 'google',
};

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });

  return { promise, resolve, reject };
}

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

  it('clears stale search results when validating an empty address', async () => {
    const googleSearch = vi.fn().mockResolvedValue({ center, places: [place], usedFallback: false });
    const sampleSearch = vi.fn();
    const googleProvider: PlaceProvider = { search: googleSearch };
    const sampleProvider: PlaceProvider = { search: sampleSearch };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('Dinh Độc Lập');
    });
    googleSearch.mockClear();
    sampleSearch.mockClear();

    await act(async () => {
      await result.current.search('');
    });

    expect(result.current.error).toBe('Vui lòng nhập địa chỉ.');
    expect(googleSearch).not.toHaveBeenCalled();
    expect(sampleSearch).not.toHaveBeenCalled();
    expect(result.current.places).toEqual([]);
    expect(result.current.center).toBeNull();
    expect(result.current.usedFallback).toBe(false);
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

  it('keeps the newest search result when an older search resolves last', async () => {
    const firstSearch = createDeferred<PlaceSearchResult>();
    const secondSearch = createDeferred<PlaceSearchResult>();
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockReturnValueOnce(firstSearch.promise).mockReturnValueOnce(secondSearch.promise),
    };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));
    let firstRequest!: Promise<void>;
    let secondRequest!: Promise<void>;

    act(() => {
      firstRequest = result.current.search('Search A');
    });
    act(() => {
      secondRequest = result.current.search('Search B');
    });

    await act(async () => {
      secondSearch.resolve({ center: alternateCenter, places: [alternatePlace], usedFallback: false });
      await secondRequest;
    });
    await act(async () => {
      firstSearch.resolve({ center, places: [place], usedFallback: false });
      await firstRequest;
    });

    expect(result.current.address).toBe('Search B');
    expect(result.current.center).toEqual(alternateCenter);
    expect(result.current.places).toEqual([alternatePlace]);
  });

  it('keeps loading while an older search resolves and a newer search is pending', async () => {
    const firstSearch = createDeferred<PlaceSearchResult>();
    const secondSearch = createDeferred<PlaceSearchResult>();
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockReturnValueOnce(firstSearch.promise).mockReturnValueOnce(secondSearch.promise),
    };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));
    let firstRequest!: Promise<void>;
    let secondRequest!: Promise<void>;

    act(() => {
      firstRequest = result.current.search('Search A');
    });
    act(() => {
      secondRequest = result.current.search('Search B');
    });

    await act(async () => {
      firstSearch.resolve({ center, places: [place], usedFallback: false });
      await firstRequest;
    });
    const loadingWhileSecondIsPending = result.current.loading;

    await act(async () => {
      secondSearch.resolve({ center: alternateCenter, places: [alternatePlace], usedFallback: false });
      await secondRequest;
    });

    expect(loadingWhileSecondIsPending).toBe(true);
    expect(result.current.loading).toBe(false);
    expect(result.current.center).toEqual(alternateCenter);
  });

  it('does not fall back when geocoding fails', async () => {
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockRejectedValue(new PlaceProviderError('Unknown address', 'geocode-failed')),
    };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('Không tồn tại');
    });

    expect(result.current.error).toBe('Không xác định được địa chỉ này');
    expect(result.current.places).toEqual([]);
    expect(result.current.center).toBeNull();
    expect(result.current.usedFallback).toBe(false);
    expect(sampleProvider.search).not.toHaveBeenCalled();
    expect(result.current.loading).toBe(false);
  });

  it('reports a generic error when the Google provider fails unexpectedly', async () => {
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockRejectedValue(new Error('Unexpected failure')),
    };
    const sampleProvider: PlaceProvider = { search: vi.fn() };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('Dinh Độc Lập');
    });

    expect(result.current.error).toBe('Không thể tìm tiện ích lúc này. Vui lòng thử lại.');
    expect(result.current.places).toEqual([]);
    expect(result.current.center).toBeNull();
    expect(result.current.usedFallback).toBe(false);
    expect(result.current.loading).toBe(false);
  });

  it('reports a generic error when the fallback provider fails', async () => {
    const googleProvider: PlaceProvider = {
      search: vi.fn().mockRejectedValue(new PlaceProviderError('Missing key', 'missing-key')),
    };
    const sampleProvider: PlaceProvider = {
      search: vi.fn().mockRejectedValue(new Error('Sample data unavailable')),
    };
    const { result } = renderHook(() => useNearbySearch({ googleProvider, sampleProvider }));

    await act(async () => {
      await result.current.search('Dinh Độc Lập');
    });

    expect(result.current.error).toBe('Không thể tìm tiện ích lúc này. Vui lòng thử lại.');
    expect(result.current.places).toEqual([]);
    expect(result.current.center).toBeNull();
    expect(result.current.usedFallback).toBe(false);
    expect(result.current.loading).toBe(false);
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
