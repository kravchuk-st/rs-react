import { CityList } from './components/CityList';
import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import { useWeatherSearch } from './hooks/useWeatherSearch';

export function App() {
  const {
    cities,
    searchStatus,
    searchError,
    selectedCity,
    weather,
    weatherStatus,
    weatherError,
    units,
    handleSearch,
    selectCity,
  } = useWeatherSearch();

  return (
    <main>
      <h1>Weather Dashboard</h1>

      <SearchBar onSearch={handleSearch} />

      {searchStatus === 'loading' && <p>Searching for cities...</p>}
      {searchStatus === 'error' && <p role="alert">{searchError}</p>}
      {searchStatus === 'success' && cities.length === 0 && (
        <p>No cities found. Try another search.</p>
      )}

      <CityList cities={cities} onSelect={selectCity} />

      {weatherStatus === 'loading' && <p>Loading weather...</p>}
      {weatherStatus === 'error' && <p role="alert">{weatherError}</p>}

      {weather && selectedCity && (
        <WeatherCard
          city={`${selectedCity.name}, ${selectedCity.country}`}
          weather={weather}
          units={units}
        />
      )}
    </main>
  );
}
