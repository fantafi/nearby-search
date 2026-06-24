import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './SearchBar';

function SearchBarHarness({ onSubmit }: { onSubmit: () => void }) {
  const [address, setAddress] = useState('');

  return (
    <SearchBar
      address={address}
      error={null}
      loading={false}
      onAddressChange={setAddress}
      onSubmit={onSubmit}
    />
  );
}

describe('SearchBar', () => {
  it('submits the entered address', async () => {
    const onSubmit = vi.fn();
    const user = userEvent.setup();

    render(<SearchBarHarness onSubmit={onSubmit} />);

    await user.type(screen.getByLabelText('Địa chỉ'), 'Dinh Độc Lập');
    await user.click(screen.getByRole('button', { name: 'Tìm' }));

    expect(screen.getByLabelText('Địa chỉ')).toHaveValue('Dinh Độc Lập');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});
