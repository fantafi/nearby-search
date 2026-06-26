import { AMENITY_LABELS, AMENITY_ORDER, type SearchSettings } from '../domain/amenities';

type SettingsPanelProps = {
  settings: SearchSettings;
  onChange: (settings: SearchSettings) => void;
};

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  function toggleCategory(category: SearchSettings['enabledCategories'][number]) {
    const enabled = settings.enabledCategories.includes(category)
      ? settings.enabledCategories.filter((item) => item !== category)
      : [...settings.enabledCategories, category];

    onChange({ ...settings, enabledCategories: AMENITY_ORDER.filter((item) => enabled.includes(item)) });
  }

  return (
    <section className="grid gap-3" aria-label="Cài đặt tìm kiếm">
      <label className="grid gap-1.5 text-sm font-bold text-atlas-ink">
        <span className="text-xs font-black uppercase tracking-[0.08em] text-atlas-muted">Bán kính</span>
        <select
          className="h-10 rounded-atlas border border-atlas-line bg-white px-3 text-sm font-bold text-atlas-ink shadow-atlas-soft"
          value={settings.radiusKm}
          onChange={(event) => onChange({ ...settings, radiusKm: Number(event.target.value) })}
        >
          <option value={1}>1 km</option>
          <option value={3}>3 km</option>
          <option value={5}>5 km</option>
          <option value={10}>10 km</option>
        </select>
      </label>

      <label className="grid gap-1.5 text-sm font-bold text-atlas-ink">
        <span className="text-xs font-black uppercase tracking-[0.08em] text-atlas-muted">Số kết quả mỗi nhóm</span>
        <select
          className="h-10 rounded-atlas border border-atlas-line bg-white px-3 text-sm font-bold text-atlas-ink shadow-atlas-soft"
          value={settings.maxResultsPerCategory}
          onChange={(event) => onChange({ ...settings, maxResultsPerCategory: Number(event.target.value) })}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
        </select>
      </label>

      <div className="grid gap-2 sm:grid-cols-2">
        {AMENITY_ORDER.map((category) => (
          <label
            key={category}
            className="flex min-w-0 items-center gap-2 rounded-atlas border border-atlas-line bg-atlas-canvas px-3 py-2 text-sm font-bold text-atlas-ink"
          >
            <input
              className="size-4 shrink-0 accent-atlas-teal"
              type="checkbox"
              checked={settings.enabledCategories.includes(category)}
              onChange={() => toggleCategory(category)}
            />
            <span className="min-w-0">{AMENITY_LABELS[category]}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
