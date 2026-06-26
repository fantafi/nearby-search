// @vitest-environment node

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');

describe('Fresh Civic Map design tokens', () => {
  it('uses the approved mint, sky, teal, and deep text palette', () => {
    expect(css).toContain('--page-bg: #f5fffb;');
    expect(css).toContain('--page-bg-secondary: #e8f6ff;');
    expect(css).toContain('--surface-strong: #eef9f3;');
    expect(css).toContain('--primary: #0f8a7c;');
    expect(css).toContain('--primary-dark: #0a665d;');
    expect(css).toContain('--text: #15333b;');
  });

  it('keeps the five amenity categories visually distinct', () => {
    expect(css).toContain('--school: #2563eb;');
    expect(css).toContain('--market: #16a34a;');
    expect(css).toContain('--hospital: #dc2626;');
    expect(css).toContain('--park: #d97706;');
    expect(css).toContain('--food: #7c3aed;');
  });

  it('does not use the previous blue-gray primary palette', () => {
    expect(css).not.toContain('#1f5f8b');
    expect(css).not.toContain('#164a70');
    expect(css).not.toContain('#eef2f7');
  });
});
