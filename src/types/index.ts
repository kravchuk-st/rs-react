import type { Dispatch } from 'react';

type Units = 'metric' | 'imperial';
type Status = 'idle' | 'loading' | 'success' | 'error';

interface SavedLocationWeather {
  tempC: number;
  code: number;
  fetchedAt: number;
}

interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: SavedLocationWeather;
  status: Status;
  error?: string;
}

type SavedLocationsAction =
  | { type: 'added'; location: SavedLocation }
  | { type: 'removed'; id: string }
  | { type: 'refetch_started'; id: string }
  | { type: 'refetch_succeeded'; id: string; weather: SavedLocationWeather }
  | { type: 'refetch_failed'; id: string; error: string };

interface SavedLocationsProps {
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

interface SearchRequest {
  city: string;
  units: Units;
}

interface CityListProps {
  cities: GeocodingResult[];
  onSelect: (city: GeocodingResult) => void;
}

interface WeatherData {
  temperatureC: number;
  feelsLikeC: number;
  minTempC: number;
  maxTempC: number;
  humidity: number;
  windSpeedKmh: number;
  code: number;
}

interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country: string;
  admin1?: string;
}

export type {
  Units,
  Status,
  SavedLocation,
  SavedLocationWeather,
  SavedLocationsAction,
  SavedLocationsProps,
  WeatherData,
  GeocodingResult,
  SearchRequest,
  CityListProps,
};
