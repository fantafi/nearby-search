import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../domain/amenities';
import { SettingsPanel } from './SettingsPanel';

describe('SettingsPanel', () => {
  it('renders Astryx selectors and checkbox list for search settings', () => {
    const onChange = vi.fn();

    render(<SettingsPanel settings={DEFAULT_SETTINGS} onChange={onChange} />);

    expect(screen.getByLabelText('Bán kính')).toBeInTheDocument();
    expect(screen.getByLabelText('Số kết quả mỗi nhóm')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Danh mục tiện ích' })).toBeInTheDocument();
  });

  it('updates radius and category toggles', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(<SettingsPanel settings={DEFAULT_SETTINGS} onChange={onChange} />);

    await user.click(screen.getByRole('combobox', { name: 'Bán kính' }));
    await user.click(screen.getByRole('option', { name: '3 km' }));
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, radiusKm: 3 });

    await user.click(screen.getByLabelText('Công viên'));
    expect(onChange).toHaveBeenLastCalledWith({
      ...DEFAULT_SETTINGS,
      enabledCategories: ['school', 'market', 'hospital', 'food'],
    });
  });
});
