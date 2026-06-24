import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

async function renderApp() {
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '');
  const { default: App } = await import('./App');

  return render(<App />);
}

describe('App', () => {
  it('renders the search title, address field, and settings summary', async () => {
    await renderApp();

    expect(screen.getByRole('heading', { name: 'Tiện ích quanh địa điểm' })).toBeInTheDocument();
    expect(screen.getByLabelText('Địa chỉ')).toBeInTheDocument();
    expect(screen.getByText('5 nhóm tiện ích · 5 km · tối đa 10 kết quả/nhóm')).toBeInTheDocument();
  });

  it('searches with sample fallback when no Google Maps API key is configured', async () => {
    const user = userEvent.setup();

    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));

    expect(await screen.findByText('Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API')).toBeInTheDocument();
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();
  });

  it('keeps current results aligned with the last submitted settings until searching again', async () => {
    const user = userEvent.setup();

    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));

    const resultsPanel = await screen.findByLabelText('Kết quả gần địa điểm');
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /5 nhóm tiện ích/ }));
    await user.click(screen.getByRole('checkbox', { name: 'Siêu thị/chợ' }));

    expect(screen.getByText('4 nhóm tiện ích · 5 km · tối đa 10 kết quả/nhóm')).toBeInTheDocument();
    expect(resultsPanel).toHaveTextContent('Siêu thị/chợ');
    expect(resultsPanel).toHaveTextContent('Chợ Bến Thành');
  });
});
