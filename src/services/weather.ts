import type { WeatherData } from '../types';

const WEATHER_API_URL = 'https://api.open-meteo.com/v1/forecast';

interface WeatherApiResponse {
  current?: {
    temperature_2m?: number;
    apparent_temperature?: number;
    relative_humidity_2m?: number;
    wind_speed_10m?: number;
    weather_code?: number;
  };
  daily?: {
    temperature_2m_min?: number[];
    temperature_2m_max?: number[];
  };
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function createWeatherUrl(latitude: number, longitude: number): string {
  const params = new URLSearchParams({
    latitude: String(latitude),
    longitude: String(longitude),
    current: [
      'temperature_2m',
      'apparent_temperature',
      'relative_humidity_2m',
      'wind_speed_10m',
      'weather_code',
    ].join(','),
    daily: 'temperature_2m_min,temperature_2m_max',
    timezone: 'auto',
    forecast_days: '1',
  });

  return `${WEATHER_API_URL}?${params.toString()}`;
}

function mapWeatherResponse(data: unknown): WeatherData {
  if (typeof data !== 'object' || data === null) {
    throw new Error('Invalid weather API response');
  }

  const weather = data as WeatherApiResponse;
  const current = weather.current;
  const daily = weather.daily;

  if (!current || !daily) {
    throw new Error('Weather data is missing');
  }

  const minTemperatures = daily.temperature_2m_min;
  const maxTemperatures = daily.temperature_2m_max;

  if (
    !isFiniteNumber(current.temperature_2m) ||
    !isFiniteNumber(current.apparent_temperature) ||
    !isFiniteNumber(current.relative_humidity_2m) ||
    !isFiniteNumber(current.wind_speed_10m) ||
    !isFiniteNumber(current.weather_code) ||
    !Array.isArray(minTemperatures) ||
    !Array.isArray(maxTemperatures) ||
    !isFiniteNumber(minTemperatures[0]) ||
    !isFiniteNumber(maxTemperatures[0])
  ) {
    throw new Error('Weather API returned incomplete data');
  }

  return {
    temperatureC: current.temperature_2m,
    feelsLikeC: current.apparent_temperature,
    minTempC: minTemperatures[0],
    maxTempC: maxTemperatures[0],
    humidity: current.relative_humidity_2m,
    windSpeedKmh: current.wind_speed_10m,
    code: current.weather_code,
  };
}

export async function fetchWeather(
  latitude: number,
  longitude: number,
  signal?: AbortSignal,
): Promise<WeatherData> {
  if (!isFiniteNumber(latitude) || !isFiniteNumber(longitude)) {
    throw new Error('Invalid location coordinates');
  }

  const response = await fetch(createWeatherUrl(latitude, longitude), {
    signal,
  });

  if (!response.ok) {
    throw new Error(`Weather request failed: ${response.status}`);
  }

  const data: unknown = await response.json();

  return mapWeatherResponse(data);
}
