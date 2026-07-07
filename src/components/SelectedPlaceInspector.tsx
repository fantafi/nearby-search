import { Button } from '@astryxdesign/core/Button';
import { Heading } from '@astryxdesign/core/Heading';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { HStack, Stack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { ExternalLink, MapPinned, X } from 'lucide-react';
import { AMENITY_LABELS, type Place } from '../domain/amenities';
import { formatDistance } from '../domain/geo';

type SelectedPlaceInspectorProps = {
  place: Place;
  onClearSelection: () => void;
};

export function SelectedPlaceInspector({ place, onClearSelection }: SelectedPlaceInspectorProps) {
  return (
    <Stack as="aside" role="complementary" aria-label="Chi tiết địa điểm đã chọn" padding={4}>
      <VStack gap={4}>
        <HStack hAlign="between" vAlign="start" gap={3} width="100%">
          <VStack gap={1} className="min-w-0">
            <Text type="supporting">{formatDistance(place.distanceMeters)}</Text>
            <Heading level={2}>{place.name}</Heading>
          </VStack>
          <IconButton
            label="Đóng chi tiết địa điểm"
            tooltip="Đóng chi tiết địa điểm"
            icon={<X size={16} aria-hidden="true" />}
            variant="ghost"
            size="sm"
            onClick={onClearSelection}
          />
        </HStack>

        <MetadataList label={{ position: 'top' }}>
          <MetadataListItem label="Khoảng cách">{formatDistance(place.distanceMeters)}</MetadataListItem>
          <MetadataListItem label="Danh mục">{AMENITY_LABELS[place.category]}</MetadataListItem>
          <MetadataListItem label="Địa chỉ">{place.address}</MetadataListItem>
        </MetadataList>

        <VStack gap={2}>
          <Button
            label="Chỉ đường"
            href={place.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="primary"
            icon={<MapPinned size={16} aria-hidden="true" />}
          />
          <Link href={place.mapsUrl} isExternalLink isStandalone>
            <ExternalLink size={16} aria-hidden="true" /> Mở Maps
          </Link>
        </VStack>
      </VStack>
    </Stack>
  );
}
