// @vitest-environment node

import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css = readFileSync(new URL('./styles.css', import.meta.url), 'utf8');
const tailwindConfig = readFileSync(new URL('../tailwind.config.ts', import.meta.url), 'utf8');
const main = readFileSync(new URL('./main.tsx', import.meta.url), 'utf8');
const packageJson = readFileSync(new URL('../package.json', import.meta.url), 'utf8');

describe('Astryx styling contract', () => {
  it('loads Astryx base CSS and the neutral built theme at the app root', () => {
    expect(main).toContain("import '@astryxdesign/core/reset.css';");
    expect(main).toContain("import '@astryxdesign/core/astryx.css';");
    expect(main).toContain("import '@astryxdesign/theme-neutral/theme.css';");
    expect(main).toContain("import { Theme } from '@astryxdesign/core';");
    expect(main).toContain("import { neutralTheme } from '@astryxdesign/theme-neutral/built';");
    expect(main).toContain('<Theme theme={neutralTheme}>');
  });

  it('declares the neutral Astryx theme for doctor detection', () => {
    expect(packageJson).toContain('"astryx"');
    expect(packageJson).toContain('"theme": "@astryxdesign/theme-neutral"');
  });

  it('keeps Tailwind only as the residual utility layer', () => {
    expect(css).toContain('@tailwind base;');
    expect(css).toContain('@tailwind components;');
    expect(css).toContain('@tailwind utilities;');
    expect(css).toContain('.google-map-canvas');
    expect(css).not.toContain('--atlas-ink');
    expect(css).not.toContain('.result-card');
    expect(css).not.toContain('.quick-chip');
  });

  it('removes Atlas palette extensions from Tailwind config', () => {
    expect(tailwindConfig).not.toContain('atlas');
    expect(tailwindConfig).not.toContain("'atlas-soft'");
    expect(tailwindConfig).not.toContain("'atlas-lg'");
  });
});
