import '@testing-library/jest-dom/vitest';

if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    }),
  });
}

if (typeof HTMLCanvasElement !== 'undefined') {
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    writable: true,
    // Astryx spinner/loading internals probe canvas APIs under jsdom.
    value: () =>
      ({
        beginPath: () => undefined,
        arc: () => undefined,
        stroke: () => undefined,
        clearRect: () => undefined,
        set lineCap(_value: string) {},
        set lineWidth(_value: number) {},
        set strokeStyle(_value: string | CanvasGradient | CanvasPattern) {},
        set globalAlpha(_value: number) {},
      }) as unknown,
  });
}
