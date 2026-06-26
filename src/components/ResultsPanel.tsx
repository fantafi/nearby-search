import { ExternalLink, MapPinned } from 'lucide-react';
import { AMENITY_COLORS, AMENITY_LABELS, type AmenityCategory, type Place } from '../domain/amenities';
import { formatDistance } from '../domain/geo';
import type { PlacesByCategory } from '../domain/placeNormalizer';

type ResultsPanelProps = {
  groupedPlaces: PlacesByCategory;
  enabledCategories: AmenityCategory[];
  selectedPlaceId: string | null;
  onSelectPlace: (place: Place) => void;
};

export function ResultsPanel({ groupedPlaces, enabledCategories, selectedPlaceId, onSelectPlace }: ResultsPanelProps) {
  return (
    <section className="grid gap-3" aria-label="Kết quả gần địa điểm">
      {enabledCategories.map((category) => {
        const places = groupedPlaces[category] ?? [];

        return (
          <div className="rounded-atlas-lg border border-atlas-line bg-white/85 p-3 shadow-atlas-soft" key={category}>
            <h2 className="mb-2 flex items-center gap-2 text-sm font-black text-atlas-ink">
              <span className="size-2.5 rounded-full" style={{ background: AMENITY_COLORS[category] }} />
              {AMENITY_LABELS[category]}
            </h2>
            {places.length === 0 ? (
              <p className="rounded-atlas bg-atlas-canvas px-3 py-3 text-sm font-semibold leading-5 text-atlas-muted">
                Chưa có kết quả trong bán kính này.
              </p>
            ) : (
              <div>
                {places.map((place) => (
                  <article
                    className={`group flex items-start gap-2.5 border-t border-atlas-line py-3 first:border-t-0 ${
                      selectedPlaceId === place.id ? 'rounded-atlas bg-atlas-tealSoft px-2 ring-1 ring-atlas-teal/30' : ''
                    }`}
                    key={place.id}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="m-0 min-w-0">
                          <button
                            type="button"
                            className="block w-full text-left text-[0.95rem] font-black leading-5 text-atlas-ink transition hover:text-atlas-tealDark"
                            aria-label={`Chọn ${place.name}`}
                            aria-pressed={selectedPlaceId === place.id}
                            onClick={() => onSelectPlace(place)}
                          >
                            {place.name}
                          </button>
                        </h3>
                        <strong className="shrink-0 rounded-full bg-atlas-canvas px-2 py-1 text-xs font-black text-atlas-tealDark">
                          {formatDistance(place.distanceMeters)}
                        </strong>
                      </div>
                      <p className="mt-1 text-sm font-medium leading-5 text-atlas-muted">{place.address}</p>
                    </div>
                    <div className="flex shrink-0 flex-col gap-1.5">
                      <a
                        href={place.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Mở Maps"
                        title="Mở Maps"
                        className="grid size-8 place-items-center rounded-atlas border border-atlas-line bg-white text-atlas-muted transition hover:border-atlas-teal hover:text-atlas-tealDark"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <ExternalLink size={14} />
                        <span className="sr-only">Mở Maps</span>
                      </a>
                      <a
                        href={place.directionsUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Chỉ đường"
                        title="Chỉ đường"
                        className="grid size-8 place-items-center rounded-atlas border border-atlas-line bg-white text-atlas-muted transition hover:border-atlas-teal hover:text-atlas-tealDark"
                        onClick={(event) => event.stopPropagation()}
                      >
                        <MapPinned size={14} />
                        <span className="sr-only">Chỉ đường</span>
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </section>
  );
}
