import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AMENITY_ORDER, DEFAULT_SETTINGS, type SearchSettings } from '../domain/amenities';
import { QuickFilters } from './QuickFilters';

function renderQuickFilters(settings: SearchSettings = DEFAULT_SETTINGS) {
  const onChange = vi.fn();
  render(
    <QuickFilters
      settings={settings}
      resultCount={6}
      radiusRefreshNeeded={false}
      onChange={onChange}
    />,
  );
  return onChange;
}

describe('QuickFilters', () => {
  it('renders category chips, radius chips, and summary', () => {
    renderQuickFilters();

    expect(screen.getByText('Filter nhanh')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tất cả' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Siêu thị/chợ' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '5 km' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('5 km · 10/nhóm · 6 điểm')).toBeInTheDocument();
  });

  it('toggles a category while preserving canonical category order', async () => {
    const user = userEvent.setup();
    const onChange = renderQuickFilters();

    await user.click(screen.getByRole('button', { name: 'Công viên' }));

    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULT_SETTINGS,
      enabledCategories: ['school', 'market', 'hospital', 'food'],
    });
  });

  it('re-enables every category from the all chip', async () => {
    const user = userEvent.setup();
    const settings = { ...DEFAULT_SETTINGS, enabledCategories: ['market'] as SearchSettings['enabledCategories'] };
    const onChange = renderQuickFilters(settings);

    await user.click(screen.getByRole('button', { name: 'Tất cả' }));

    expect(onChange).toHaveBeenCalledWith({ ...settings, enabledCategories: AMENITY_ORDER });
  });

  it('updates radius from quick radius chips', async () => {
    const user = userEvent.setup();
    const onChange = renderQuickFilters();

    await user.click(screen.getByRole('button', { name: '10 km' }));

    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, radiusKm: 10 });
  });

  it('shows refresh hint when expanded radius needs a new search', () => {
    render(
      <QuickFilters
        settings={{ ...DEFAULT_SETTINGS, radiusKm: 10 }}
        resultCount={6}
        radiusRefreshNeeded
        onChange={() => undefined}
      />,
    );

    expect(screen.getByText('Tìm lại để cập nhật bán kính 10 km.')).toBeInTheDocument();
  });
});
