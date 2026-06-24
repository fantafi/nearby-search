import { describe, expect, it } from 'vitest';
import { calculateDistanceMeters, formatDistance } from './geo';

describe('geo utilities', () => {
  it('calculates distance between two Ho Chi Minh City coordinates', () => {
    const distance = calculateDistanceMeters(
      { lat: 10.776889, lng: 106.700806 },
      { lat: 10.762622, lng: 106.660172 },
    );

    expect(distance).toBeGreaterThan(4600);
    expect(distance).toBeLessThan(4800);
  });

  it('formats meters below one kilometer', () => {
    expect(formatDistance(850)).toBe('850 m');
  });

  it('formats kilometers from one kilometer upward', () => {
    expect(formatDistance(1450)).toBe('1.5 km');
  });
});
