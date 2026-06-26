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
    <section className="results-panel" aria-label="Kết quả gần địa điểm">
      {enabledCategories.map((category) => {
        const places = groupedPlaces[category] ?? [];

        return (
          <div className="result-group" key={category}>
            <h2>
              <span className="group-dot" style={{ background: AMENITY_COLORS[category] }} />
              {AMENITY_LABELS[category]}
            </h2>
            {places.length === 0 ? (
              <p className="empty-state">Chưa có kết quả trong bán kính này.</p>
            ) : (
              <div className="result-card-list">
                {places.map((place) => (
                  <article className={`result-card ${selectedPlaceId === place.id ? 'is-selected' : ''}`} key={place.id}>
                    <div className="result-card-main">
                      <div className="result-card-heading-row">
                        <h3>
                          <button
                            type="button"
                            className="result-card-select"
                            aria-label={`Chọn ${place.name}`}
                            aria-pressed={selectedPlaceId === place.id}
                            onClick={() => onSelectPlace(place)}
                          >
                            {place.name}
                          </button>
                        </h3>
                        <strong className="result-distance">{formatDistance(place.distanceMeters)}</strong>
                      </div>
                      <p>{place.address}</p>
                    </div>
                    <div className="result-actions">
                      <a
                        href={place.mapsUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Mở Maps"
                        title="Mở Maps"
                        className="result-action-link"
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
                        className="result-action-link"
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
