import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { AMENITY_LABELS, AMENITY_ORDER, DEFAULT_SETTINGS, type SearchSettings } from '../domain/amenities';
import { QuickFilters } from './QuickFilters';

function renderQuickFilters(settings: SearchSettings = DEFAULT_SETTINGS) {
  const onChange = vi.fn();
  render(
    <QuickFilters
      settings={settings}
      resultCount={6}
      searchRefreshNeeded={false}
      onChange={onChange}
    />,
  );
  return onChange;
}

describe('QuickFilters', () => {
  it('renders category chips, radius chips, and summary', () => {
    renderQuickFilters();

    const title = screen.getByText('Filter nhanh');
    const summary = screen.getByText('5 km · 10/nhóm · 6 điểm');

    expect(title).toBeInTheDocument();
    expect(title.tagName).toBe('SPAN');
    expect(summary.tagName).toBe('STRONG');
    expect(screen.getByRole('group', { name: 'Nhóm tiện ích' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Bán kính nhanh' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tất cả' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Siêu thị/chợ' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: '5 km' })).toHaveAttribute('aria-pressed', 'true');
    expect(summary).toBeInTheDocument();
  });

  it('toggles a category while preserving canonical category order', async () => {
    const user = userEvent.setup();
    const onChange = renderQuickFilters();

    await user.click(screen.getByRole('button', { name: 'Công viên' }));

    expect(onChange).toHaveBeenCalledWith({
      ...DEFAULT_SETTINGS,
      enabledCategories: AMENITY_ORDER.filter((category) => category !== 'park'),
    });
  });

  it('re-enables every category from the all chip', async () => {
    const user = userEvent.setup();
    const settings = { ...DEFAULT_SETTINGS, enabledCategories: ['market'] as SearchSettings['enabledCategories'] };
    const onChange = renderQuickFilters(settings);

    await user.click(screen.getByRole('button', { name: 'Tất cả' }));

    const nextSettings = onChange.mock.calls[0]?.[0] as SearchSettings;

    expect(nextSettings).toEqual({ ...settings, enabledCategories: AMENITY_ORDER });
    expect(nextSettings.enabledCategories).not.toBe(AMENITY_ORDER);
  });

  it('keeps empty category state interactive from category and all chips', async () => {
    const user = userEvent.setup();
    const settings = { ...DEFAULT_SETTINGS, enabledCategories: [] as SearchSettings['enabledCategories'] };
    const onChange = renderQuickFilters(settings);

    expect(screen.getByRole('button', { name: 'Tất cả' })).toHaveAttribute('aria-pressed', 'false');
    AMENITY_ORDER.forEach((category) => {
      expect(screen.getByRole('button', { name: AMENITY_LABELS[category] })).toHaveAttribute('aria-pressed', 'false');
    });

    await user.click(screen.getByRole('button', { name: 'Công viên' }));
    await user.click(screen.getByRole('button', { name: 'Tất cả' }));

    const categorySettings = onChange.mock.calls[0]?.[0] as SearchSettings;
    const allSettings = onChange.mock.calls[1]?.[0] as SearchSettings;

    expect(categorySettings).toEqual({ ...settings, enabledCategories: ['park'] });
    expect(allSettings).toEqual({ ...settings, enabledCategories: AMENITY_ORDER });
    expect(allSettings.enabledCategories).not.toBe(AMENITY_ORDER);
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
        searchRefreshNeeded
        onChange={() => undefined}
      />,
    );

    expect(screen.getByText('Tìm lại để cập nhật tiêu chí tìm kiếm.')).toBeInTheDocument();
  });
});
