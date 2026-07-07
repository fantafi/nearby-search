import { Banner } from '@astryxdesign/core/Banner';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Text } from '@astryxdesign/core/Text';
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
    <section aria-label="Filter nhanh" className="grid gap-3">
      <div className="flex items-center justify-between gap-3">
        <Text type="label">Filter nhanh</Text>
        <Text type="supporting" hasTabularNumbers>
          {summary}
        </Text>
      </div>

      <TabList
        aria-label="Danh mục tiện ích"
        value={activeCategoryTab}
        onChange={(value) => onCategoryTabChange(value as CategoryTab)}
        size="sm"
        hasDivider
      >
        {categoryTabs.map((tab) => (
          <Tab key={tab.value} value={tab.value} label={tab.label} />
        ))}
      </TabList>

      <SegmentedControl
        label="Bán kính nhanh"
        value={String(settings.radiusKm)}
        onChange={(value) => onChange({ ...settings, radiusKm: Number(value) })}
        size="sm"
        layout="fill"
      >
        {RADIUS_OPTIONS.map((radiusKm) => (
          <SegmentedControlItem key={radiusKm} value={String(radiusKm)} label={`${radiusKm} km`} />
        ))}
      </SegmentedControl>

      {searchRefreshNeeded ? (
        <Banner status="warning" title="Tìm lại để cập nhật tiêu chí tìm kiếm." />
      ) : null}
    </section>
  );
}
