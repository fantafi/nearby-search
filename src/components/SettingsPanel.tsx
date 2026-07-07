import { CheckboxList, CheckboxListItem } from '@astryxdesign/core/CheckboxList';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { Section } from '@astryxdesign/core/Section';
import { Selector } from '@astryxdesign/core/Selector';
import { AMENITY_LABELS, AMENITY_ORDER, type SearchSettings } from '../domain/amenities';

type SettingsPanelProps = {
  settings: SearchSettings;
  onChange: (settings: SearchSettings) => void;
};

const radiusOptions = [
  { value: '1', label: '1 km' },
  { value: '3', label: '3 km' },
  { value: '5', label: '5 km' },
  { value: '10', label: '10 km' },
];

const resultOptions = [
  { value: '5', label: '5' },
  { value: '10', label: '10' },
  { value: '15', label: '15' },
];

export function SettingsPanel({ settings, onChange }: SettingsPanelProps) {
  return (
    <Section padding={3} variant="transparent">
      <FormLayout>
        <Selector
          label="Bán kính"
          options={radiusOptions}
          value={String(settings.radiusKm)}
          onChange={(value) => onChange({ ...settings, radiusKm: Number(value) })}
        />
        <Selector
          label="Số kết quả mỗi nhóm"
          options={resultOptions}
          value={String(settings.maxResultsPerCategory)}
          onChange={(value) => onChange({ ...settings, maxResultsPerCategory: Number(value) })}
        />
        <CheckboxList
          label="Danh mục tiện ích"
          value={settings.enabledCategories}
          onChange={(values) =>
            onChange({
              ...settings,
              enabledCategories: AMENITY_ORDER.filter((category) => values.includes(category)),
            })
          }
          hasDividers
          density="compact"
        >
          {AMENITY_ORDER.map((category) => (
            <CheckboxListItem key={category} value={category} label={AMENITY_LABELS[category]} />
          ))}
        </CheckboxList>
      </FormLayout>
    </Section>
  );
}
