import { AMENITY_LABELS, AMENITY_ORDER, type AmenityCategory, type SearchSettings } from '../domain/amenities';

type QuickFiltersProps = {
  settings: SearchSettings;
  resultCount: number;
  searchRefreshNeeded: boolean;
  onChange: (settings: SearchSettings) => void;
};

const RADIUS_OPTIONS = [1, 5, 10];
const baseChip =
  'rounded-full border px-3 py-2 text-xs font-extrabold leading-none transition focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-teal-200';
const inactiveChip = 'border-atlas-line bg-white text-atlas-muted hover:border-atlas-teal hover:text-atlas-ink';
const activeChip = 'border-atlas-teal bg-atlas-tealSoft text-atlas-tealDark shadow-atlas-soft';

function classNames(...names: Array<string | false>) {
  return names.filter(Boolean).join(' ');
}

export function QuickFilters({ settings, resultCount, searchRefreshNeeded, onChange }: QuickFiltersProps) {
  const allCategoriesEnabled = AMENITY_ORDER.every((category) => settings.enabledCategories.includes(category));
  const summary = `${settings.radiusKm} km · ${settings.maxResultsPerCategory}/nhóm · ${resultCount} điểm`;

  function toggleCategory(category: AmenityCategory) {
    const enabled = settings.enabledCategories.includes(category)
      ? settings.enabledCategories.filter((item) => item !== category)
      : [...settings.enabledCategories, category];

    onChange({ ...settings, enabledCategories: AMENITY_ORDER.filter((item) => enabled.includes(item)) });
  }

  return (
    <section
      className="grid gap-2.5 rounded-atlas-lg border border-atlas-line bg-white/80 p-3 shadow-atlas-soft backdrop-blur"
      aria-label="Filter nhanh"
    >
      <div className="flex items-center justify-between gap-3 text-xs font-black text-atlas-muted">
        <span>Filter nhanh</span>
        <strong className="text-right text-atlas-ink">{summary}</strong>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Nhóm tiện ích">
        <button
          type="button"
          className={classNames(baseChip, allCategoriesEnabled ? activeChip : inactiveChip)}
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
              className={classNames(baseChip, isActive ? activeChip : inactiveChip)}
              aria-pressed={isActive}
              onClick={() => toggleCategory(category)}
            >
              {AMENITY_LABELS[category]}
            </button>
          );
        })}
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Bán kính nhanh">
        {RADIUS_OPTIONS.map((radiusKm) => {
          const isActive = settings.radiusKm === radiusKm;

          return (
            <button
              key={radiusKm}
              type="button"
              className={classNames(
                'rounded-atlas border px-3 py-2 text-xs font-black leading-none transition',
                isActive
                  ? 'border-atlas-ink bg-atlas-ink text-white shadow-atlas-soft'
                  : 'border-atlas-line bg-white text-atlas-muted hover:text-atlas-ink',
              )}
              aria-pressed={isActive}
              onClick={() => onChange({ ...settings, radiusKm })}
            >
              {radiusKm} km
            </button>
          );
        })}
      </div>

      {searchRefreshNeeded ? (
        <p className="rounded-atlas bg-amber-50 px-3 py-2 text-xs font-bold leading-5 text-amber-900">
          Tìm lại để cập nhật tiêu chí tìm kiếm.
        </p>
      ) : null}
    </section>
  );
}
