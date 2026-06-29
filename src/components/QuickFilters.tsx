import { AMENITY_LABELS, AMENITY_ORDER, type AmenityCategory, type SearchSettings } from '../domain/amenities';

export type CategoryTab = AmenityCategory | 'all';

type QuickFiltersProps = {
  activeCategoryTab: CategoryTab;
  settings: SearchSettings;
  resultCount: number;
  searchRefreshNeeded: boolean;
  onCategoryTabChange: (category: CategoryTab) => void;
  onChange: (settings: SearchSettings) => void;
};

const RADIUS_OPTIONS = [1, 5, 10];
const categoryTabs: Array<{ label: string; value: CategoryTab }> = [
  { label: 'Tất cả', value: 'all' },
  ...AMENITY_ORDER.map((category) => ({ label: AMENITY_LABELS[category], value: category })),
];
const baseTab =
  'rounded-atlas px-3 py-2 text-xs font-black leading-none transition focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-teal-200';
const inactiveTab = 'text-atlas-muted hover:bg-white hover:text-atlas-ink';
const activeTab = 'bg-atlas-ink text-white shadow-atlas-soft';

function classNames(...names: Array<string | false>) {
  return names.filter(Boolean).join(' ');
}

export function QuickFilters({
  activeCategoryTab,
  settings,
  resultCount,
  searchRefreshNeeded,
  onCategoryTabChange,
  onChange,
}: QuickFiltersProps) {
  const summary = `${settings.radiusKm} km · ${settings.maxResultsPerCategory}/nhóm · ${resultCount} điểm`;

  return (
    <section
      className="grid gap-2.5 rounded-atlas-lg border border-atlas-line bg-white/80 p-3 shadow-atlas-soft backdrop-blur"
      aria-label="Filter nhanh"
    >
      <div className="flex items-center justify-between gap-3 text-xs font-black text-atlas-muted">
        <span>Filter nhanh</span>
        <strong className="text-right text-atlas-ink">{summary}</strong>
      </div>

      <div
        className="flex flex-wrap gap-1 rounded-atlas border border-atlas-line bg-atlas-canvas p-1"
        role="tablist"
        aria-label="Danh mục tiện ích"
      >
        {categoryTabs.map((tab) => {
          const isActive = activeCategoryTab === tab.value;

          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              className={classNames(baseTab, isActive ? activeTab : inactiveTab)}
              aria-selected={isActive}
              onClick={() => onCategoryTabChange(tab.value)}
            >
              {tab.label}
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
