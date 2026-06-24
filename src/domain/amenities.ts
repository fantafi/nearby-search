export type AmenityCategory = 'school' | 'market' | 'hospital' | 'park' | 'food';

export type Coordinate = {
  lat: number;
  lng: number;
};

export type SearchSettings = {
  radiusKm: number;
  maxResultsPerCategory: number;
  enabledCategories: AmenityCategory[];
};

export type RawPlace = {
  id: string;
  name: string;
  category: AmenityCategory;
  address: string;
  location: Coordinate;
  source: 'google' | 'sample';
};

export type Place = RawPlace & {
  distanceMeters: number;
  mapsUrl: string;
  directionsUrl: string;
};

export const AMENITY_ORDER: AmenityCategory[] = ['school', 'market', 'hospital', 'park', 'food'];

export const AMENITY_LABELS: Record<AmenityCategory, string> = {
  school: 'Trường học',
  market: 'Siêu thị/chợ',
  hospital: 'Bệnh viện',
  park: 'Công viên',
  food: 'Nhà hàng, quán ăn',
};

export const AMENITY_COLORS: Record<AmenityCategory, string> = {
  school: '#2563eb',
  market: '#16a34a',
  hospital: '#dc2626',
  park: '#d97706',
  food: '#7c3aed',
};

export const DEFAULT_SETTINGS: SearchSettings = {
  radiusKm: 5,
  maxResultsPerCategory: 10,
  enabledCategories: AMENITY_ORDER,
};
