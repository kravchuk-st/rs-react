type Units = 'metric' | 'imperial';
type Status = 'idle' | 'loading' | 'success' | 'error';

interface SavedLocation {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  units: Units;
  weather?: {
    tempC: number;
    code: number;
    fetchedAt: number;
  };
  status: Status;
  error?: string;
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

export type { Units, Status, SavedLocation, WeatherData, GeocodingResult };
