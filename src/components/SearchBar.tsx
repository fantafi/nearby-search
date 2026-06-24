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
      className="search-bar"
      onSubmit={(event) => {
        event.preventDefault();
        if (loading) {
          return;
        }
        onSubmit();
      }}
    >
      <label className="sr-only" htmlFor="address">
        Địa chỉ
      </label>
      <input
        id="address"
        className="address-input"
        value={address}
        onChange={(event) => onAddressChange(event.target.value)}
        placeholder="Nhập địa chỉ"
        disabled={loading}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'address-error' : undefined}
      />
      <button className="primary-button" type="submit" disabled={loading}>
        {loading ? 'Đang tìm' : 'Tìm'}
      </button>
      {error ? (
        <p id="address-error" className="field-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}
