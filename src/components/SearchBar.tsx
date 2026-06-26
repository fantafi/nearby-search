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
      className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2"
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
        className={`h-11 min-w-0 rounded-atlas border bg-white/95 px-3 text-[0.96rem] text-atlas-ink shadow-atlas-soft outline-none transition placeholder:text-atlas-muted disabled:cursor-not-allowed disabled:opacity-70 ${
          error ? 'border-red-500' : 'border-atlas-line'
        }`}
        value={address}
        onChange={(event) => onAddressChange(event.target.value)}
        placeholder="Nhập địa chỉ"
        disabled={loading}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? 'address-error' : undefined}
      />
      <button
        className="h-11 min-w-16 rounded-atlas bg-atlas-ink px-4 text-[0.95rem] font-black leading-none text-white shadow-atlas-soft transition hover:bg-atlas-tealDark disabled:cursor-not-allowed disabled:opacity-70"
        type="submit"
        disabled={loading}
      >
        {loading ? 'Đang tìm' : 'Tìm'}
      </button>
      {error ? (
        <p id="address-error" className="col-span-full -mt-0.5 text-sm font-semibold leading-5 text-red-700">
          {error}
        </p>
      ) : null}
    </form>
  );
}
