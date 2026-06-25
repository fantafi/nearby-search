import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

async function renderApp() {
  vi.resetModules();
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '');
  const { default: App } = await import('./App');

  return render(<App />);
}

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('App', () => {
  it('renders search, settings icon, and quick filters', async () => {
    await renderApp();

    expect(screen.getByRole('heading', { name: 'Tiện ích quanh địa điểm' })).toBeInTheDocument();
    expect(screen.getByLabelText('Địa chỉ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mở cài đặt' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('region', { name: 'Filter nhanh' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tất cả' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '5 km' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('opens detailed settings from the settings icon', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.click(screen.getByRole('button', { name: 'Mở cài đặt' }));

    expect(screen.getByRole('button', { name: 'Mở cài đặt' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('region', { name: 'Cài đặt tìm kiếm' })).toBeInTheDocument();
  });

  it('searches with sample fallback when no Google Maps API key is configured', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));

    expect(await screen.findByText('Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API')).toBeInTheDocument();
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();
    expect(screen.getByText('6 địa điểm trong bán kính 5 km')).toBeInTheDocument();
  });

  it('quick category filters keep result list and map markers in sync', async () => {
    const user = userEvent.setup();
    const { container } = await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Công viên 30/4')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Công viên' }));

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    expect(within(resultsPanel).queryByText('Công viên 30/4')).not.toBeInTheDocument();
    expect(within(resultsPanel).queryByText('Công viên Tao Đàn')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.fallback-place-marker')).toHaveLength(4);
  });

  it('shows a refresh hint when expanding radius beyond submitted results', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    await screen.findByText('Chợ Bến Thành');

    await user.click(screen.getByRole('button', { name: '10 km' }));

    expect(screen.getByText('Tìm lại để cập nhật bán kính 10 km.')).toBeInTheDocument();
  });
});
