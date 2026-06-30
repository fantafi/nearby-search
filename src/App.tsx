import { MapPin, Settings } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapView } from './components/MapView';
import { QuickFilters, type CategoryTab } from './components/QuickFilters';
import { ResultsPanel } from './components/ResultsPanel';
import { SearchBar } from './components/SearchBar';
import { SettingsPanel } from './components/SettingsPanel';
import { DEFAULT_SETTINGS, type AmenityCategory, type Place, type SearchSettings } from './domain/amenities';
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

function limitPlacesPerCategory(places: Place[], maxResultsPerCategory: number) {
  const counts = new Map<AmenityCategory, number>();

  return places.filter((place) => {
    const currentCount = counts.get(place.category) ?? 0;
    if (currentCount >= maxResultsPerCategory) {
      return false;
    }
    counts.set(place.category, currentCount + 1);
    return true;
  });
}

export default function App() {
  const googleMapsApiKey = getGoogleMapsApiKey();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [activeCategoryTab, setActiveCategoryTab] = useState<CategoryTab>('all');
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [resultSettings, setResultSettings] = useState<SearchSettings>(DEFAULT_SETTINGS);
  const searchRunId = useRef(0);
  const googleProvider = useMemo(() => new GooglePlaceProvider(googleMapsApiKey), [googleMapsApiKey]);
  const sampleProvider = useMemo(() => new SamplePlaceProvider(), []);
  const searchState = useNearbySearch({ googleProvider, sampleProvider });

  const visiblePlaces = useMemo(() => {
    const enabledCategories = new Set(searchState.settings.enabledCategories);
    const radiusMeters = searchState.settings.radiusKm * 1000;

    const placesInCurrentScope = searchState.places.filter((place) => {
      const matchesAdvancedSettings = enabledCategories.has(place.category);
      const matchesRadius = place.distanceMeters <= radiusMeters;
      const matchesActiveTab = activeCategoryTab === 'all' || place.category === activeCategoryTab;

      return matchesAdvancedSettings && matchesRadius && matchesActiveTab;
    });

    return limitPlacesPerCategory(placesInCurrentScope, searchState.settings.maxResultsPerCategory);
  }, [
    activeCategoryTab,
    searchState.places,
    searchState.settings.enabledCategories,
    searchState.settings.maxResultsPerCategory,
    searchState.settings.radiusKm,
  ]);

  const visibleGroupedPlaces = useMemo(() => groupPlacesByCategory(visiblePlaces), [visiblePlaces]);
  const submittedCategories = useMemo(
    () => new Set<AmenityCategory>(resultSettings.enabledCategories),
    [resultSettings.enabledCategories],
  );
  const categoriesAddedBeyondSubmittedSearch =
    searchState.center !== null &&
    searchState.settings.enabledCategories.some((category) => !submittedCategories.has(category));
  const enabledResultCategories = useMemo(() => {
    if (!categoriesAddedBeyondSubmittedSearch) {
      return searchState.settings.enabledCategories;
    }

    return searchState.settings.enabledCategories.filter((category) => submittedCategories.has(category));
  }, [categoriesAddedBeyondSubmittedSearch, searchState.settings.enabledCategories, submittedCategories]);
  const resultsPanelCategories = useMemo<AmenityCategory[]>(() => {
    if (activeCategoryTab === 'all') {
      return enabledResultCategories;
    }

    return enabledResultCategories.includes(activeCategoryTab) ? [activeCategoryTab] : [];
  }, [activeCategoryTab, enabledResultCategories]);
  const visibleSelectedPlace = useMemo(() => {
    if (!selectedPlace) {
      return null;
    }

    return visiblePlaces.find((place) => place.id === selectedPlace.id) ?? null;
  }, [selectedPlace, visiblePlaces]);
  const selectedPlaceId = visibleSelectedPlace?.id ?? null;
  const searchRefreshNeeded =
    searchState.center !== null &&
    (searchState.settings.radiusKm > resultSettings.radiusKm ||
      searchState.settings.maxResultsPerCategory > resultSettings.maxResultsPerCategory ||
      categoriesAddedBeyondSubmittedSearch);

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

  const handleClearSelection = useCallback(() => {
    setSelectedPlace(null);
  }, []);

  useEffect(() => {
    if (selectedPlace && !visibleSelectedPlace) {
      setSelectedPlace(null);
    }
  }, [selectedPlace, visibleSelectedPlace]);

  return (
    <main className="grid min-h-screen grid-cols-1 gap-4 p-3 text-atlas-ink md:grid-cols-[minmax(360px,420px)_minmax(0,1fr)] md:grid-rows-[auto_minmax(0,1fr)] md:p-4">
      <section className="relative z-10 grid min-w-0 content-start gap-3 md:col-start-1 md:row-start-1" aria-labelledby="app-title">
        <header className="flex min-h-11 items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid size-9 shrink-0 place-items-center rounded-atlas border border-atlas-line bg-white text-atlas-teal shadow-atlas-soft">
              <MapPin size={21} aria-hidden="true" />
            </span>
            <h1 id="app-title" className="m-0 text-[1.32rem] font-black leading-[1.05] tracking-normal text-atlas-ink">
              Tiện ích quanh địa điểm
            </h1>
          </div>
          <button
            type="button"
            className="grid size-10 shrink-0 place-items-center rounded-atlas border border-atlas-line bg-white/90 text-atlas-muted shadow-atlas-soft transition hover:border-atlas-teal hover:bg-atlas-tealSoft hover:text-atlas-tealDark"
            aria-label="Cài đặt"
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
          activeCategoryTab={activeCategoryTab}
          settings={searchState.settings}
          resultCount={visiblePlaces.length}
          searchRefreshNeeded={searchRefreshNeeded}
          onCategoryTabChange={setActiveCategoryTab}
          onChange={searchState.updateSettings}
        />

        <div className="relative">
          {settingsOpen ? (
            <div
              id="settings-panel-content"
              className="rounded-atlas-lg border border-atlas-line bg-white/95 p-3 shadow-atlas backdrop-blur md:absolute md:left-0 md:top-0 md:z-30 md:w-full"
            >
              <SettingsPanel settings={searchState.settings} onChange={searchState.updateSettings} />
            </div>
          ) : null}
        </div>

        {searchState.notice ? (
          <div
            className="rounded-atlas border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-semibold leading-5 text-amber-900"
            role="status"
          >
            {searchState.notice}
          </div>
        ) : null}
      </section>

      <section
        className="min-w-0 md:sticky md:top-4 md:col-start-2 md:row-span-2 md:row-start-1 md:h-[calc(100vh-2rem)] md:min-h-[520px]"
        aria-label="Bản đồ và vị trí"
      >
        <MapView
          apiKey={googleMapsApiKey}
          center={searchState.center}
          places={visiblePlaces}
          radiusKm={searchState.settings.radiusKm}
          selectedPlace={visibleSelectedPlace}
          selectedPlaceId={selectedPlaceId}
          onClearSelection={handleClearSelection}
          onSelectPlace={handleSelectPlace}
        />
      </section>

      <section className="min-w-0 overflow-auto pr-0 md:col-start-1 md:row-start-2 md:min-h-0">
        <div
          className="mb-3 flex items-center justify-between gap-3 rounded-atlas border border-atlas-line bg-white/80 px-3 py-2 text-sm font-extrabold text-atlas-ink shadow-atlas-soft"
          role="status"
        >
          <span>
            {visiblePlaces.length} địa điểm trong bán kính {searchState.settings.radiusKm} km
          </span>
          {searchState.usedFallback ? (
            <span className="shrink-0 rounded-full bg-atlas-tealSoft px-2.5 py-1 text-xs font-black text-atlas-tealDark">
              Dữ liệu mẫu
            </span>
          ) : null}
        </div>
        <ResultsPanel
          groupedPlaces={visibleGroupedPlaces}
          enabledCategories={resultsPanelCategories}
          selectedPlaceId={selectedPlaceId}
          onSelectPlace={handleSelectPlace}
        />
      </section>
    </main>
  );
}
