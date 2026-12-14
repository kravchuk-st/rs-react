import { CityList } from './components/CityList';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ErrorTrigger } from './components/ErrorTrigger';
import { SavedLocations } from './components/SavedLocations';
import { SearchBar } from './components/SearchBar';
import { StatusMessage } from './components/StatusMessage';
import { WeatherResult } from './components/WeatherResult';
import { useSavedLocations } from './hooks/useSavedLocations';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const search = useWeatherSearch();
  const { cities, selectedCity, weather, units } = search;
  const { locations, dispatch } = useSavedLocations();

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <ErrorBoundary>
        <SearchBar onSearch={search.handleSearch} />

        <StatusMessage
          status={search.searchStatus}
          loadingText="Searching for cities..."
          error={search.searchError}
          emptyText={cities.length === 0 ? 'No cities found. Try another search.' : undefined}
        />

        <CityList cities={cities} onSelect={search.selectCity} />

        <StatusMessage
          status={search.weatherStatus}
          loadingText="Loading weather..."
          error={search.weatherError}
        />

        {weather && selectedCity && (
          <WeatherResult
            city={selectedCity}
            weather={weather}
            units={units}
            locations={locations}
            dispatch={dispatch}
          />
        )}

        <SavedLocations locations={locations} dispatch={dispatch} />

        <ErrorTrigger />
      </ErrorBoundary>
    </main>
  );
}
