import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

function SearchBarHarness({ loading = false, onSubmit }: { loading?: boolean; onSubmit: () => void }) {
  const [address, setAddress] = useState('');

  return (
    <SearchBar
      address={address}
      error={null}
      loading={loading}
      onAddressChange={setAddress}
      onSubmit={onSubmit}
    />
  );
}

describe('SearchBar', () => {
  it('renders an Astryx-labeled address input and submit button', () => {
    render(<SearchBarHarness onSubmit={() => undefined} />);

    expect(screen.getByLabelText('Địa chỉ')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tìm' })).toBeInTheDocument();
  });

  it('submits the entered address', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(<SearchBarHarness onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));

    expect(screen.getByLabelText('Địa chỉ')).toHaveValue('Dinh Độc Lập');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('disables the address input while loading', () => {
    render(<SearchBarHarness loading onSubmit={() => undefined} />);

    expect(screen.getByLabelText('Địa chỉ')).toBeDisabled();
  });

  it('does not submit with Enter while loading', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(
      <SearchBar
        address="Dinh Độc Lập"
        error={null}
        loading
        onAddressChange={() => undefined}
        onSubmit={onSubmit}
      />,
    );

    const addressInput = screen.getByLabelText('Địa chỉ');
    await user.click(addressInput);
    await user.keyboard('{Enter}');
    fireEvent.submit(addressInput.closest('form') as HTMLFormElement);

    expect(onSubmit).not.toHaveBeenCalled();
  });
});
