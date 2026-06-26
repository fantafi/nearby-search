// @vitest-environment node

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
const tailwindConfig = readFileSync(new URL('../tailwind.config.ts', import.meta.url), 'utf8');

describe('Atlas Light Tailwind styling contract', () => {
  it('uses Tailwind as the primary styling layer', () => {
    expect(css).toContain('@tailwind base;');
    expect(css).toContain('@tailwind components;');
    expect(css).toContain('@tailwind utilities;');
  });

  it('defines the approved Atlas Light palette', () => {
    expect(tailwindConfig).toContain("ink: '#172026'");
    expect(tailwindConfig).toContain("canvas: '#f7f9fb'");
    expect(tailwindConfig).toContain("sky: '#eaf5fb'");
    expect(tailwindConfig).toContain("teal: '#0c8b7f'");
    expect(tailwindConfig).toContain("coral: '#ff765e'");
    expect(tailwindConfig).toContain("blue: '#2f6fe4'");
  });

  it('keeps only minimal global component CSS for map and accessibility utilities', () => {
    expect(css).toContain('.sr-only');
    expect(css).toContain('.atlas-map-grid');
    expect(css).not.toContain('.app-shell');
    expect(css).not.toContain('.result-card');
    expect(css).not.toContain('.quick-chip');
  });
});
