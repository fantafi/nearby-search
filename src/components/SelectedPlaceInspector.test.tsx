import { readFileSync } from 'node:fs';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SelectedPlaceInspector } from './SelectedPlaceInspector';
import type { Place } from '../domain/amenities';

const place: Place = {
  id: 'food-1',
  name: 'Nhà hàng Ngon',
  address: '160 Pasteur, Quận 1',
  category: 'food',
  location: { lat: 10.776, lng: 106.7 },
  source: 'sample',
  distanceMeters: 520,
  mapsUrl: 'https://maps.example/place',
  directionsUrl: 'https://maps.example/directions',
};

describe('SelectedPlaceInspector', () => {
  it('renders selected place metadata and navigation actions', () => {
    render(<SelectedPlaceInspector place={place} onClearSelection={() => undefined} />);

    const inspector = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });

    expect(within(inspector).getByRole('heading', { name: 'Nhà hàng Ngon' })).toBeInTheDocument();
    expect(within(inspector).getAllByText('520 m')).toHaveLength(2);
    expect(within(inspector).getByText('Nhà hàng, quán ăn')).toBeInTheDocument();
    expect(within(inspector).getByText('160 Pasteur, Quận 1')).toBeInTheDocument();
    expect(within(inspector).getByRole('link', { name: /Chỉ đường/ })).toHaveAttribute(
      'href',
      place.directionsUrl,
    );
    expect(within(inspector).getByRole('link', { name: /Mở Maps/ })).toHaveAttribute('href', place.mapsUrl);
  });

  it('keeps layout wrappers and directions action on Astryx primitives in source', () => {
    const source = readFileSync('src/components/SelectedPlaceInspector.tsx', 'utf8');

    expect(source).not.toMatch(/<aside\b/);
    expect(source).not.toMatch(/<div\b/);
    expect(source).toContain('<Stack as="aside" role="complementary" aria-label="Chi tiết địa điểm đã chọn"');
    expect(source).toContain('<Button');
    expect(source).toContain('href={place.directionsUrl}');
    expect(source).not.toContain('<Link href={place.directionsUrl}');
  });

  it('calls onClearSelection from the close button', async () => {
    const user = userEvent.setup();
    const onClearSelection = vi.fn();

    render(<SelectedPlaceInspector place={place} onClearSelection={onClearSelection} />);

    await user.click(screen.getByRole('button', { name: 'Đóng chi tiết địa điểm' }));

    expect(onClearSelection).toHaveBeenCalledTimes(1);
  });
});
