import type { RawPlace } from '../domain/amenities';

export const SAMPLE_CENTER = { lat: 10.776889, lng: 106.700806 };

export const SAMPLE_PLACES: RawPlace[] = [
  {
    id: 'sample-school-1',
    name: 'Trường THPT Trưng Vương',
    category: 'school',
    address: '3A Nguyễn Bỉnh Khiêm, Quận 1, TP.HCM',
    location: { lat: 10.784079, lng: 106.702521 },
    source: 'sample',
  },
  {
    id: 'sample-market-1',
    name: 'Chợ Bến Thành',
    category: 'market',
    address: 'Lê Lợi, Phường Bến Thành, Quận 1, TP.HCM',
    location: { lat: 10.772549, lng: 106.698301 },
    source: 'sample',
  },
  {
    id: 'sample-hospital-1',
    name: 'Bệnh viện Nhi Đồng 2',
    category: 'hospital',
    address: '14 Lý Tự Trọng, Quận 1, TP.HCM',
    location: { lat: 10.782988, lng: 106.704197 },
    source: 'sample',
  },
  {
    id: 'sample-park-1',
    name: 'Công viên 30/4',
    category: 'park',
    address: 'Lê Duẩn, Phường Bến Nghé, Quận 1, TP.HCM',
    location: { lat: 10.779783, lng: 106.699018 },
    source: 'sample',
  },
  {
    id: 'sample-food-1',
    name: 'Nhà hàng Ngon',
    category: 'food',
    address: '160 Pasteur, Phường Bến Nghé, Quận 1, TP.HCM',
    location: { lat: 10.777295, lng: 106.695963 },
    source: 'sample',
  },
  {
    id: 'sample-park-2',
    name: 'Công viên Tao Đàn',
    category: 'park',
    address: 'Trương Định, Quận 1, TP.HCM',
    location: { lat: 10.772671, lng: 106.693143 },
    source: 'sample',
  },
];
