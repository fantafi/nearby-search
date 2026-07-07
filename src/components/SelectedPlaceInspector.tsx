import { Heading } from '@astryxdesign/core/Heading';
import { IconButton } from '@astryxdesign/core/IconButton';
import { Link } from '@astryxdesign/core/Link';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Section } from '@astryxdesign/core/Section';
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
    <aside aria-label="Chi tiết địa điểm đã chọn" role="complementary">
      <Section padding={4}>
        <div className="grid gap-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <Text type="supporting">{formatDistance(place.distanceMeters)}</Text>
              <Heading level={2}>{place.name}</Heading>
            </div>
            <IconButton
              label="Đóng chi tiết địa điểm"
              tooltip="Đóng chi tiết địa điểm"
              icon={<X size={16} aria-hidden="true" />}
              variant="ghost"
              size="sm"
              onClick={onClearSelection}
            />
          </div>

          <MetadataList label={{ position: 'top' }}>
            <MetadataListItem label="Khoảng cách">{formatDistance(place.distanceMeters)}</MetadataListItem>
            <MetadataListItem label="Danh mục">{AMENITY_LABELS[place.category]}</MetadataListItem>
            <MetadataListItem label="Địa chỉ">{place.address}</MetadataListItem>
          </MetadataList>

          <div className="grid gap-2">
            <Link href={place.directionsUrl} isExternalLink isStandalone>
              <MapPinned size={16} aria-hidden="true" /> Chỉ đường
            </Link>
            <Link href={place.mapsUrl} isExternalLink isStandalone>
              <ExternalLink size={16} aria-hidden="true" /> Mở Maps
            </Link>
          </div>
        </div>
      </Section>
    </aside>
  );
}
