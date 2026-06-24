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
    <section className="settings-panel" aria-label="Cài đặt tìm kiếm">
      <label>
        <span>Bán kính</span>
        <select
          value={settings.radiusKm}
          onChange={(event) => onChange({ ...settings, radiusKm: Number(event.target.value) })}
        >
          <option value={1}>1 km</option>
          <option value={3}>3 km</option>
          <option value={5}>5 km</option>
          <option value={10}>10 km</option>
        </select>
      </label>

      <label>
        <span>Số kết quả mỗi nhóm</span>
        <select
          value={settings.maxResultsPerCategory}
          onChange={(event) => onChange({ ...settings, maxResultsPerCategory: Number(event.target.value) })}
        >
          <option value={5}>5</option>
          <option value={10}>10</option>
          <option value={15}>15</option>
        </select>
      </label>

      <div className="category-toggle-list">
        {AMENITY_ORDER.map((category) => (
          <label key={category} className="category-toggle">
            <input
              type="checkbox"
              checked={settings.enabledCategories.includes(category)}
              onChange={() => toggleCategory(category)}
            />
            <span>{AMENITY_LABELS[category]}</span>
          </label>
        ))}
      </div>
    </section>
  );
}
