import { normalizePlaces } from '../domain/placeNormalizer';
import type { SearchSettings } from '../domain/amenities';
import { SAMPLE_CENTER, SAMPLE_PLACES } from './sampleData';
import type { PlaceProvider, PlaceSearchResult } from './placeProvider';

export class SamplePlaceProvider implements PlaceProvider {
  async search(_address: string, settings: SearchSettings): Promise<PlaceSearchResult> {
    return {
      center: SAMPLE_CENTER,
      places: normalizePlaces(SAMPLE_PLACES, SAMPLE_CENTER, settings),
      usedFallback: true,
      message: 'Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API',
    };
  }
}
