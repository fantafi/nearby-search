// @vitest-environment node

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');

function getCustomProperty(name: string) {
  const match = css.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6});`));
  if (!match) {
    throw new Error(`Missing CSS custom property --${name}`);
  }
  return match[1];
}

function getRule(selector: string) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp(`${escapedSelector}\\s*\\{([\\s\\S]*?)\\}`));
  if (!match) {
    throw new Error(`Missing CSS rule ${selector}`);
  }
  return match[1];
}

function hexToRgb(hex: string) {
  const value = Number.parseInt(hex.slice(1), 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function linearChannel(channel: number) {
  const value = channel / 255;
  return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function relativeLuminance(hex: string) {
  const { r, g, b } = hexToRgb(hex);
  return 0.2126 * linearChannel(r) + 0.7152 * linearChannel(g) + 0.0722 * linearChannel(b);
}

function contrastRatio(foreground: string, background: string) {
  const foregroundLum = relativeLuminance(foreground);
  const backgroundLum = relativeLuminance(background);
  const lighter = Math.max(foregroundLum, backgroundLum);
  const darker = Math.min(foregroundLum, backgroundLum);
  return (lighter + 0.05) / (darker + 0.05);
}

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

  it('keeps primary action text contrast accessible', () => {
    const primaryButtonRule = getRule('.primary-button');
    const backgroundVariable = primaryButtonRule.match(/background:\s*var\(--([^)]+)\);/)?.[1];

    expect(backgroundVariable).toBe('primary-dark');
    expect(contrastRatio('#ffffff', getCustomProperty(backgroundVariable ?? ''))).toBeGreaterThanOrEqual(4.5);
  });

  it('keeps interactive result title contrast accessible', () => {
    const hoverRule = getRule('.result-card-select:hover');
    const colorVariable = hoverRule.match(/color:\s*var\(--([^)]+)\);/)?.[1];

    expect(colorVariable).toBe('primary-dark');
    expect(contrastRatio(getCustomProperty(colorVariable ?? ''), '#ffffff')).toBeGreaterThanOrEqual(4.5);
  });
});
