import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS } from '../domain/amenities';
import { SettingsPanel } from './SettingsPanel';

describe('SettingsPanel', () => {
  it('updates radius and category toggles', async () => {
    const onChange = vi.fn();
    const user = userEvent.setup();

    render(<SettingsPanel settings={DEFAULT_SETTINGS} onChange={onChange} />);

    await user.selectOptions(screen.getByLabelText('Bán kính'), '3');
    expect(onChange).toHaveBeenCalledWith({ ...DEFAULT_SETTINGS, radiusKm: 3 });

    await user.click(screen.getByLabelText('Công viên'));
    expect(onChange).toHaveBeenLastCalledWith({
      ...DEFAULT_SETTINGS,
      enabledCategories: ['school', 'market', 'hospital', 'food'],
    });
  });
});
