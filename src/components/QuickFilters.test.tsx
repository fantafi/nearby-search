import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type SearchSettings } from '../domain/amenities';
import { QuickFilters, type CategoryTab } from './QuickFilters';

function renderQuickFilters(settings: SearchSettings = DEFAULT_SETTINGS, activeCategoryTab: CategoryTab = 'all') {
  const onChange = vi.fn();
  const onCategoryTabChange = vi.fn();
  render(
    <QuickFilters
      activeCategoryTab={activeCategoryTab}
      settings={settings}
      resultCount={6}
      searchRefreshNeeded={false}
      onCategoryTabChange={onCategoryTabChange}
      onChange={onChange}
    />,
  );
  return { onCategoryTabChange, onChange };
}

describe('QuickFilters', () => {
  it('renders category tabs, radius chips, and summary', () => {
    renderQuickFilters();

    const title = screen.getByText('Filter nhanh');
    const summary = screen.getByText('5 km · 10/nhóm · 6 điểm');

    expect(title).toBeInTheDocument();
    expect(title.tagName).toBe('SPAN');
    expect(summary.tagName).toBe('STRONG');
    expect(screen.getByRole('tablist', { name: 'Danh mục tiện ích' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Bán kính nhanh' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Tất cả' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Siêu thị/chợ' })).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('button', { name: '5 km' })).toHaveAttribute('aria-pressed', 'true');
    expect(summary).toBeInTheDocument();
  });

  it('switches category tabs without changing search settings', async () => {
    const user = userEvent.setup();
    const { onCategoryTabChange, onChange } = renderQuickFilters();

    await user.click(screen.getByRole('tab', { name: 'Công viên' }));

    expect(onCategoryTabChange).toHaveBeenCalledWith('park');
    expect(onChange).not.toHaveBeenCalled();
  });

  it('switches back to the all tab', async () => {
    const user = userEvent.setup();
    const { onCategoryTabChange } = renderQuickFilters(DEFAULT_SETTINGS, 'market');

    expect(screen.getByRole('tab', { name: 'Siêu thị/chợ' })).toHaveAttribute('aria-selected', 'true');

    await user.click(screen.getByRole('tab', { name: 'Tất cả' }));

    expect(onCategoryTabChange).toHaveBeenCalledWith('all');
  });

  it('updates radius from quick radius chips', async () => {
    const user = userEvent.setup();
    const { onChange } = renderQuickFilters();

    await user.click(screen.getByRole('button', { name: '10 km' }));

    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, radiusKm: 10 });
  });

  it('shows refresh hint when expanded radius needs a new search', () => {
    render(
      <QuickFilters
        settings={{ ...DEFAULT_SETTINGS, radiusKm: 10 }}
        activeCategoryTab="all"
        resultCount={6}
        searchRefreshNeeded
        onCategoryTabChange={() => undefined}
        onChange={() => undefined}
      />,
    );

    expect(screen.getByText('Tìm lại để cập nhật tiêu chí tìm kiếm.')).toBeInTheDocument();
  });
});
