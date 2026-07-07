import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Coordinate, Place, SearchSettings } from './domain/amenities';

async function renderApp() {
  vi.resetModules();
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '');
  const { default: App } = await import('./App');

  return render(<App />);
}

afterEach(() => {
  vi.doUnmock('./providers/sampleProvider');
  vi.unstubAllEnvs();
});

function buildFoodPlace(id: number, center: Coordinate): Place {
  return {
    id: `food-${id}`,
    name: `Quán ăn thử ${id}`,
    category: 'food',
    address: `${id} Pasteur, Quận 1, TP.HCM`,
    location: { lat: center.lat + id * 0.0001, lng: center.lng },
    distanceMeters: id * 100,
    mapsUrl: `https://example.test/maps/${id}`,
    directionsUrl: `https://example.test/directions/${id}`,
    source: 'sample',
  };
}

async function renderAppWithSamplePlaces(places: Place[]) {
  vi.resetModules();
  vi.stubEnv('VITE_GOOGLE_MAPS_API_KEY', '');
  vi.doMock('./providers/sampleProvider', () => ({
    SamplePlaceProvider: class {
      async search(_address: string, _settings: SearchSettings) {
        return {
          center: { lat: 10.776889, lng: 106.700806 },
          places,
          usedFallback: true,
          message: 'Đang dùng dữ liệu mẫu vì chưa cấu hình Google Maps API',
        };
      }
    },
  }));
  const { default: App } = await import('./App');

  return render(<App />);
}

describe('App', () => {
  it('renders search, settings icon, and quick filters', async () => {
    await renderApp();

    expect(screen.getByRole('heading', { name: 'Tiện ích quanh địa điểm' })).toBeInTheDocument();
    expect(screen.getByLabelText('Địa chỉ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cài đặt' })).toHaveAttribute('aria-expanded', 'false');
    expect(screen.getByRole('region', { name: 'Filter nhanh' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Danh mục tiện ích' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tất cả' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('radio', { name: '5 km' })).toBeChecked();
  });

  it('opens detailed settings from the settings icon', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.click(screen.getByRole('button', { name: 'Cài đặt' }));

    expect(screen.getByRole('button', { name: 'Cài đặt' })).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByLabelText('Bán kính')).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Danh mục tiện ích' })).toBeInTheDocument();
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

  it('opens and closes the map detail rail from a selected result', async () => {
    const user = userEvent.setup();
    const center = { lat: 10.776889, lng: 106.700806 };
    await renderAppWithSamplePlaces([buildFoodPlace(1, center)]);

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Quán ăn thử 1')).toBeInTheDocument();

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    await user.click(within(resultsPanel).getByRole('button', { name: 'Chọn Quán ăn thử 1' }));

    const rail = screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' });
    expect(within(rail).getByText('Quán ăn thử 1')).toBeInTheDocument();
    expect(within(rail).getByRole('link', { name: 'Chỉ đường' })).toHaveAttribute(
      'href',
      'https://example.test/directions/1',
    );

    await user.click(within(rail).getByRole('button', { name: 'Đóng chi tiết địa điểm' }));

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
    expect(within(resultsPanel).getByRole('button', { name: 'Chọn Quán ăn thử 1' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
  });

  it('closes the map detail rail when the selected result is filtered out', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    await user.click(within(resultsPanel).getByRole('button', { name: 'Chọn Chợ Bến Thành' }));
    expect(screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Công viên' }));

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
  });

  it('keeps the map detail rail closed when returning to all results after filtering out the selected result', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    await user.click(within(resultsPanel).getByRole('button', { name: 'Chọn Chợ Bến Thành' }));
    expect(screen.getByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Công viên' }));

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Tất cả' }));

    expect(screen.queryByRole('complementary', { name: 'Chi tiết địa điểm đã chọn' })).not.toBeInTheDocument();
  });

  it('category tabs switch result list and map markers to a single category view', async () => {
    const user = userEvent.setup();
    const { container } = await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Công viên 30/4')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Công viên' }));

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    expect(within(resultsPanel).getByText('Công viên 30/4')).toBeInTheDocument();
    expect(within(resultsPanel).getByText('Công viên Tao Đàn')).toBeInTheDocument();
    expect(within(resultsPanel).queryByText('Chợ Bến Thành')).not.toBeInTheDocument();
    expect(within(resultsPanel).queryByText('Bệnh viện Nhi Đồng 2')).not.toBeInTheDocument();
    expect(container.querySelectorAll('.fallback-place-marker')).toHaveLength(2);
    expect(screen.getByText('2 địa điểm trong bán kính 5 km')).toBeInTheDocument();
  });

  it('shows a refresh hint when expanding radius beyond submitted results', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    await screen.findByText('Chợ Bến Thành');

    await user.click(screen.getByRole('radio', { name: '10 km' }));

    expect(screen.getByText('Tìm lại để cập nhật tiêu chí tìm kiếm.')).toBeInTheDocument();
  });

  it('shows a refresh hint when enabling a category that was not included in submitted results', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.click(screen.getByRole('button', { name: 'Cài đặt' }));
    await user.click(screen.getByLabelText('Trường học'));
    await user.click(screen.getByLabelText('Siêu thị/chợ'));
    await user.click(screen.getByLabelText('Bệnh viện'));
    await user.click(screen.getByLabelText('Nhà hàng, quán ăn'));
    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Công viên 30/4')).toBeInTheDocument();

    await user.click(screen.getByLabelText('Nhà hàng, quán ăn'));

    expect(screen.getByText('Tìm lại để cập nhật tiêu chí tìm kiếm.')).toBeInTheDocument();

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    expect(within(resultsPanel).queryByText('Nhà hàng, quán ăn')).not.toBeInTheDocument();
    expect(within(resultsPanel).queryByText('Chưa có kết quả trong bán kính này.')).not.toBeInTheDocument();
  });

  it('shows a refresh hint when increasing max results beyond submitted results', async () => {
    const user = userEvent.setup();
    await renderApp();

    await user.click(screen.getByRole('button', { name: 'Cài đặt' }));
    await user.click(screen.getByRole('combobox', { name: 'Số kết quả mỗi nhóm' }));
    await user.click(screen.getByRole('option', { name: '5' }));
    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Chợ Bến Thành')).toBeInTheDocument();

    await user.click(screen.getByRole('combobox', { name: 'Số kết quả mỗi nhóm' }));
    await user.click(screen.getByRole('option', { name: '10' }));

    expect(screen.getByText('Tìm lại để cập nhật tiêu chí tìm kiếm.')).toBeInTheDocument();
  });

  it('limits visible results by the current max results per category', async () => {
    const user = userEvent.setup();
    const center = { lat: 10.776889, lng: 106.700806 };
    await renderAppWithSamplePlaces(Array.from({ length: 6 }, (_, index) => buildFoodPlace(index + 1, center)));

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));
    expect(await screen.findByText('Quán ăn thử 6')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Cài đặt' }));
    await user.click(screen.getByRole('combobox', { name: 'Số kết quả mỗi nhóm' }));
    await user.click(screen.getByRole('option', { name: '5' }));

    const resultsPanel = screen.getByRole('region', { name: 'Kết quả gần địa điểm' });
    expect(within(resultsPanel).getByText('Quán ăn thử 1')).toBeInTheDocument();
    expect(within(resultsPanel).getByText('Quán ăn thử 5')).toBeInTheDocument();
    expect(within(resultsPanel).queryByText('Quán ăn thử 6')).not.toBeInTheDocument();
    expect(screen.getByText('5 địa điểm trong bán kính 5 km')).toBeInTheDocument();
  });
});
