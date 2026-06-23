import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('App', () => {
  it('renders the Vietnamese app title', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: 'Tiện ích quanh địa điểm' })).toBeInTheDocument();
  });
});
