import { Button } from '@astryxdesign/core/Button';
import { EmptyState } from '@astryxdesign/core/EmptyState';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { HStack, Stack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { Token } from '@astryxdesign/core/Token';
import { ExternalLink, MapPinned } from 'lucide-react';
import { AMENITY_LABELS, type AmenityCategory, type Place } from '../domain/amenities';
import { formatDistance } from '../domain/geo';
import type { PlacesByCategory } from '../domain/placeNormalizer';

type ResultsPanelProps = {
  groupedPlaces: PlacesByCategory;
  enabledCategories: AmenityCategory[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
};

const RESULT_GROUP_LABELS: Record<AmenityCategory, string> = {
  school: 'Trường học',
  market: 'Siêu thị',
  hospital: 'Bệnh viện',
  park: 'Công viên',
  food: 'Nhà hàng',
};

function ResultActions({ place }: { place: Place }) {
  return (
    <HStack gap={1} vAlign="center">
      <Link href={place.mapsUrl} target="_blank" rel="noopener noreferrer" label="Mở Maps" tooltip="Mở Maps">
        <ExternalLink size={15} aria-hidden="true" />
      </Link>
      <Link href={place.directionsUrl} target="_blank" rel="noopener noreferrer" label="Chỉ đường" tooltip="Chỉ đường">
        <MapPinned size={15} aria-hidden="true" />
      </Link>
    </HStack>
  );
}

export function ResultsPanel({ groupedPlaces, enabledCategories, selectedPlaceId, onSelectPlace }: ResultsPanelProps) {
  return (
    <Stack as="section" gap={4} aria-label="Kết quả gần địa điểm">
      {enabledCategories.map((category) => {
        const places = groupedPlaces[category] ?? [];
        const groupLabel = RESULT_GROUP_LABELS[category] ?? AMENITY_LABELS[category];
        const header = (
          <HStack hAlign="between" vAlign="center" gap={3} width="100%">
            <Text type="label">{groupLabel}</Text>
            <Stack as="span" aria-hidden="true">
              <Token label={`${places.length}`} size="sm" color="gray" />
            </Stack>
          </HStack>
        );

        return (
          <List key={category} header={header} hasDividers density="compact">
            {places.length === 0 ? (
              <ListItem
                label="Chưa có kết quả"
                description={
                  <EmptyState
                    title="Chưa có kết quả"
                    description="Không có địa điểm trong bán kính và bộ lọc hiện tại."
                    isCompact
                  />
                }
              />
            ) : (
              places.map((place) => {
                const isSelected = selectedPlaceId === place.id;

                return (
                  <ListItem
                    key={place.id}
                    label={place.name}
                    description={place.address}
                    isSelected={isSelected}
                    startContent={
                      <Button
                        label={`Chọn ${place.name}`}
                        variant={isSelected ? 'primary' : 'ghost'}
                        size="sm"
                        aria-pressed={isSelected}
                        onClick={() => onSelectPlace(place)}
                      />
                    }
                    endContent={
                      <VStack gap={2} hAlign="end">
                        <Token label={formatDistance(place.distanceMeters)} size="sm" color="teal" />
                        <ResultActions place={place} />
                      </VStack>
                    }
                  />
                );
              })
            )}
          </List>
        );
      })}
    </Stack>
  );
}
