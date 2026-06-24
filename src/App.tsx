import { SlidersHorizontal } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { MapView } from './components/MapView';
import { ResultsPanel } from './components/ResultsPanel';
import { SearchBar } from './components/SearchBar';
import { SettingsPanel } from './components/SettingsPanel';
import { AMENITY_LABELS, DEFAULT_SETTINGS, type Place, type SearchSettings } from './domain/amenities';
import { useNearbySearch } from './hooks/useNearbySearch';
import { GooglePlaceProvider } from './providers/googlePlaceProvider';
import { SamplePlaceProvider } from './providers/sampleProvider';

type ViteImportMeta = ImportMeta & {
  env: {
    VITE_GOOGLE_MAPS_API_KEY?: string;
  };
};

function getGoogleMapsApiKey() {
  return (import.meta as ViteImportMeta).env.VITE_GOOGLE_MAPS_API_KEY ?? '';
}

export default function App() {
  const googleMapsApiKey = getGoogleMapsApiKey();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [resultSettings, setResultSettings] = useState<SearchSettings>(DEFAULT_SETTINGS);
  const searchRunId = useRef(0);
  const googleProvider = useMemo(() => new GooglePlaceProvider(googleMapsApiKey), [googleMapsApiKey]);
  const sampleProvider = useMemo(() => new SamplePlaceProvider(), []);
  const searchState = useNearbySearch({ googleProvider, sampleProvider });
  const selectedPlaceId = selectedPlace?.id ?? null;
  const enabledCount = searchState.settings.enabledCategories.length;
  const settingsSummary = `${enabledCount} nhóm tiện ích · ${searchState.settings.radiusKm} km · tối đa ${searchState.settings.maxResultsPerCategory} kết quả/nhóm`;

  const handleSearch = useCallback(() => {
    const submittedSettings = searchState.settings;
    const runId = searchRunId.current + 1;
    searchRunId.current = runId;
    setSelectedPlace(null);
    void searchState.search().finally(() => {
      if (searchRunId.current === runId) {
        setResultSettings(submittedSettings);
      }
    });
  }, [searchState]);

  const handleSelectPlace = useCallback((place: Place) => {
    setSelectedPlace(place);
  }, []);

  return (
    <main className="app-shell">
      <section className="control-column" aria-labelledby="app-title">
        <header className="app-header">
          <h1 id="app-title">Tiện ích quanh địa điểm</h1>
        </header>

        <SearchBar
          address={searchState.address}
          error={searchState.error}
          loading={searchState.loading}
          onAddressChange={searchState.setAddress}
          onSubmit={handleSearch}
        />

        <div className="settings-collapsible">
          <button
            type="button"
            className="settings-summary-button"
            aria-expanded={settingsOpen}
            aria-controls="settings-panel-content"
            onClick={() => setSettingsOpen((isOpen) => !isOpen)}
          >
            <SlidersHorizontal size={18} aria-hidden="true" />
            <span className="sr-only">Cài đặt tìm kiếm: </span>
            <span>{settingsSummary}</span>
          </button>

          {settingsOpen ? (
            <div id="settings-panel-content" className="settings-panel-content">
              <SettingsPanel settings={searchState.settings} onChange={searchState.updateSettings} />
            </div>
          ) : null}
        </div>

        {searchState.notice ? (
          <div className="notice-banner" role="status">
            {searchState.notice}
          </div>
        ) : null}

        <ul className="amenity-chip-list" aria-label="Nhóm tiện ích đang bật">
          {searchState.settings.enabledCategories.map((category) => (
            <li className="amenity-chip" key={category}>
              {AMENITY_LABELS[category]}
            </li>
          ))}
        </ul>
      </section>

      <section className="map-column" aria-label="Bản đồ và vị trí">
        <MapView
          apiKey={googleMapsApiKey}
          center={searchState.center}
          places={searchState.places}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={handleSelectPlace}
        />
      </section>

      <section className="results-column">
        <ResultsPanel
          groupedPlaces={searchState.groupedPlaces}
          enabledCategories={resultSettings.enabledCategories}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={handleSelectPlace}
        />
      </section>
    </main>
  );
}
