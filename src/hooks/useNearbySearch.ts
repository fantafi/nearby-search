import { useMemo, useState } from 'react';
import { DEFAULT_SETTINGS, type Coordinate, type Place, type SearchSettings } from '../domain/amenities';
import { groupPlacesByCategory, type PlacesByCategory } from '../domain/placeNormalizer';
import { PlaceProviderError, type PlaceProvider } from '../providers/placeProvider';

type UseNearbySearchOptions = {
  googleProvider: PlaceProvider;
  sampleProvider: PlaceProvider;
};

export type NearbySearchState = {
  address: string;
  settings: SearchSettings;
  loading: boolean;
  error: string | null;
  notice: string | null;
  center: Coordinate | null;
  places: Place[];
  groupedPlaces: PlacesByCategory;
  usedFallback: boolean;
  setAddress: (address: string) => void;
  updateSettings: (settings: SearchSettings) => void;
  search: (addressOverride?: string) => Promise<void>;
};

const FALLBACK_REASONS = new Set<PlaceProviderError['reason']>(['missing-key', 'quota', 'permission', 'network']);

export function useNearbySearch({ googleProvider, sampleProvider }: UseNearbySearchOptions): NearbySearchState {
  const [address, setAddress] = useState('');
  const [settings, setSettings] = useState<SearchSettings>(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [center, setCenter] = useState<Coordinate | null>(null);
  const [places, setPlaces] = useState<Place[]>([]);
  const [usedFallback, setUsedFallback] = useState(false);

  const groupedPlaces = useMemo(() => groupPlacesByCategory(places), [places]);

  async function search(addressOverride?: string) {
    const nextAddress = (addressOverride ?? address).trim();
    setAddress(nextAddress);

    if (!nextAddress) {
      setError('Vui lòng nhập địa chỉ.');
      setNotice(null);
      return;
    }

    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const result = await googleProvider.search(nextAddress, settings);
      setCenter(result.center);
      setPlaces(result.places);
      setUsedFallback(false);
      setNotice(result.message ?? null);
    } catch (unknownError) {
      if (unknownError instanceof PlaceProviderError && unknownError.reason === 'geocode-failed') {
        setError('Không xác định được địa chỉ này');
        setPlaces([]);
        setCenter(null);
        setUsedFallback(false);
        return;
      }

      if (unknownError instanceof PlaceProviderError && FALLBACK_REASONS.has(unknownError.reason)) {
        const fallback = await sampleProvider.search(nextAddress, settings);
        setCenter(fallback.center);
        setPlaces(fallback.places);
        setUsedFallback(true);
        setNotice(fallback.message ?? 'Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API');
        return;
      }

      setError('Không thể tìm tiện ích lúc này. Vui lòng thử lại.');
      setPlaces([]);
      setCenter(null);
      setUsedFallback(false);
    } finally {
      setLoading(false);
    }
  }

  return {
    address,
    settings,
    loading,
    error,
    notice,
    center,
    places,
    groupedPlaces,
    usedFallback,
    setAddress,
    updateSettings: setSettings,
    search,
  };
}
