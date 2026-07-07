import { Button } from '@astryxdesign/core/Button';
import { TextInput } from '@astryxdesign/core/TextInput';

type SearchBarProps = {
  address: string;
  error: string | null;
  loading: boolean;
  onAddressChange: (address: string) => void;
  onSubmit: () => void;
};

export function SearchBar({ address, error, loading, onAddressChange, onSubmit }: SearchBarProps) {
  return (
    <form
      className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2"
      onSubmit={(event) => {
        event.preventDefault();
        if (!loading) {
          onSubmit();
        }
      }}
    >
      <TextInput
        label="Địa chỉ"
        value={address}
        onChange={onAddressChange}
        placeholder="Nhập địa chỉ"
        isDisabled={loading}
        isLoading={loading}
        hasClear
        status={error ? { type: 'error', message: error } : undefined}
      />
      <Button label={loading ? 'Đang tìm' : 'Tìm'} type="submit" variant="primary" isLoading={loading} />
    </form>
  );
}
