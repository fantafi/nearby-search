import { AMENITY_LABELS, AMENITY_ORDER, type AmenityCategory, type SearchSettings } from '../domain/amenities';

type QuickFiltersProps = {
  settings: SearchSettings;
  resultCount: number;
  radiusRefreshNeeded: boolean;
  onChange: (settings: SearchSettings) => void;
};

const RADIUS_OPTIONS = [1, 5, 10];

function classNames(...names: Array<string | false>) {
  return names.filter(Boolean).join(' ');
}

export function QuickFilters({ settings, resultCount, radiusRefreshNeeded, onChange }: QuickFiltersProps) {
  const allCategoriesEnabled = AMENITY_ORDER.every((category) => settings.enabledCategories.includes(category));
  const summary = `${settings.radiusKm} km · ${settings.maxResultsPerCategory}/nhóm · ${resultCount} điểm`;

  function toggleCategory(category: AmenityCategory) {
    const enabled = settings.enabledCategories.includes(category)
      ? settings.enabledCategories.filter((item) => item !== category)
      : [...settings.enabledCategories, category];

    onChange({ ...settings, enabledCategories: AMENITY_ORDER.filter((item) => enabled.includes(item)) });
  }

  return (
    <section className="quick-filters" aria-label="Filter nhanh">
      <div className="quick-filter-header">
        <span>Filter nhanh</span>
        <strong>{summary}</strong>
      </div>

      <div className="quick-chip-row" role="group" aria-label="Nhóm tiện ích">
        <button
          type="button"
          className={classNames('quick-chip', 'quick-chip-all', allCategoriesEnabled && 'is-active')}
          aria-pressed={allCategoriesEnabled}
          onClick={() => onChange({ ...settings, enabledCategories: [...AMENITY_ORDER] })}
        >
          Tất cả
        </button>
        {AMENITY_ORDER.map((category) => {
          const isActive = settings.enabledCategories.includes(category);

          return (
            <button
              key={category}
              type="button"
              className={classNames('quick-chip', `quick-chip-${category}`, isActive && 'is-active')}
              aria-pressed={isActive}
              onClick={() => toggleCategory(category)}
            >
              {AMENITY_LABELS[category]}
            </button>
          );
        })}
      </div>

      <div className="quick-radius-row" role="group" aria-label="Bán kính nhanh">
        {RADIUS_OPTIONS.map((radiusKm) => {
          const isActive = settings.radiusKm === radiusKm;

          return (
            <button
              key={radiusKm}
              type="button"
              className={classNames('radius-chip', isActive && 'is-active')}
              aria-pressed={isActive}
              onClick={() => onChange({ ...settings, radiusKm })}
            >
              {radiusKm} km
            </button>
          );
        })}
      </div>

      {radiusRefreshNeeded ? (
        <p className="filter-refresh-hint">Tìm lại để cập nhật bán kính {settings.radiusKm} km.</p>
      ) : null}
    </section>
  );
}
