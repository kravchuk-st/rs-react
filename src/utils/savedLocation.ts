import type { GeocodingResult, SavedLocation, Units, WeatherData } from '../types';

export function createSavedLocation(
  city: GeocodingResult,
  weather: WeatherData,
  units: Units,
): SavedLocation {
  return {
    id: String(city.id),
    name: `${city.name}, ${city.country}`,
    latitude: city.latitude,
    longitude: city.longitude,
    units,
    weather: { tempC: weather.temperatureC, code: weather.code, fetchedAt: Date.now() },
    status: 'success',
  };
}
