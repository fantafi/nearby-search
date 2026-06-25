import { MapPin, Settings } from 'lucide-react';
import { useCallback, useMemo, useRef, useState } from 'react';
import { MapView } from './components/MapView';
import { QuickFilters } from './components/QuickFilters';
import { ResultsPanel } from './components/ResultsPanel';
import { SearchBar } from './components/SearchBar';
import { SettingsPanel } from './components/SettingsPanel';
import { DEFAULT_SETTINGS, type Place, type SearchSettings } from './domain/amenities';
import { groupPlacesByCategory } from './domain/placeNormalizer';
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

  const visiblePlaces = useMemo(() => {
    const enabledCategories = new Set(searchState.settings.enabledCategories);
    const radiusMeters = searchState.settings.radiusKm * 1000;

    return searchState.places.filter(
      (place) => enabledCategories.has(place.category) && place.distanceMeters <= radiusMeters,
    );
  }, [searchState.places, searchState.settings.enabledCategories, searchState.settings.radiusKm]);

  const visibleGroupedPlaces = useMemo(() => groupPlacesByCategory(visiblePlaces), [visiblePlaces]);
  const selectedPlaceId =
    selectedPlace && visiblePlaces.some((place) => place.id === selectedPlace.id) ? selectedPlace.id : null;
  const radiusRefreshNeeded =
    searchState.center !== null &&
    searchState.places.length > 0 &&
    searchState.settings.radiusKm > resultSettings.radiusKm;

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
          <div className="brand-lockup">
            <MapPin size={22} aria-hidden="true" />
            <h1 id="app-title">Tiện ích quanh địa điểm</h1>
          </div>
          <button
            type="button"
            className="settings-icon-button"
            aria-label="Mở cài đặt"
            aria-expanded={settingsOpen}
            aria-controls="settings-panel-content"
            onClick={() => setSettingsOpen((isOpen) => !isOpen)}
          >
            <Settings size={20} aria-hidden="true" />
          </button>
        </header>

        <SearchBar
          address={searchState.address}
          error={searchState.error}
          loading={searchState.loading}
          onAddressChange={searchState.setAddress}
          onSubmit={handleSearch}
        />

        <QuickFilters
          settings={searchState.settings}
          resultCount={visiblePlaces.length}
          radiusRefreshNeeded={radiusRefreshNeeded}
          onChange={searchState.updateSettings}
        />

        <div className="settings-collapsible">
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
      </section>

      <section className="map-column" aria-label="Bản đồ và vị trí">
        <MapView
          apiKey={googleMapsApiKey}
          center={searchState.center}
          places={visiblePlaces}
          radiusKm={searchState.settings.radiusKm}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={handleSelectPlace}
        />
      </section>

      <section className="results-column">
        <div className="result-summary-strip" role="status">
          <span>
            {visiblePlaces.length} địa điểm trong bán kính {searchState.settings.radiusKm} km
          </span>
          {searchState.usedFallback ? <span className="summary-pill">Dữ liệu mẫu</span> : null}
        </div>
        <ResultsPanel
          groupedPlaces={visibleGroupedPlaces}
          enabledCategories={searchState.settings.enabledCategories}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={handleSelectPlace}
        />
      </section>
    </main>
  );
}
