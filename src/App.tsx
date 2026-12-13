import { SearchBar } from './components/SearchBar';
import { WeatherCard } from './components/WeatherCard';
import type { Units } from './types';

function handleSearch(city: string, units: Units) {
  console.log('City:', city);
  console.log('Units:', units);
}

export function App() {
  return (
    <main>
      <h1>Weather Dashboard</h1>
      <SearchBar onSearch={handleSearch} />
      <WeatherCard
        city="Kyiv"
        units="metric"
        weather={{
          temperatureC: 20,
          feelsLikeC: 19,
          minTempC: 17,
          maxTempC: 23,
          humidity: 65,
          windSpeedKmh: 12,
          code: 1,
        }}
      />
    </main>
  );
}
