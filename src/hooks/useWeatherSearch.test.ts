import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { searchCities } from '../services/geocoding';
import { fetchWeather } from '../services/weather';
import type { GeocodingResult, WeatherData } from '../types';
import { useWeatherSearch } from './useWeatherSearch';

vi.mock('../services/geocoding', () => ({
  searchCities: vi.fn(),
}));

vi.mock('../services/weather', () => ({
  fetchWeather: vi.fn(),
}));

const cities: GeocodingResult[] = [
  {
    id: 1,
    name: 'Kyiv',
    latitude: 50.45,
    longitude: 30.52,
    country: 'Ukraine',
  },
];

const weather: WeatherData = {
  temperatureC: 15,
  feelsLikeC: 14,
  minTempC: 10,
  maxTempC: 18,
  humidity: 70,
  windSpeedKmh: 12,
  code: 2,
};

beforeEach(() => {
  vi.clearAllMocks();
});

describe('useWeatherSearch - initial state', () => {
  it('returns initial state', () => {
    const { result } = renderHook(() => useWeatherSearch());

    expect(result.current.cities).toEqual([]);
    expect(result.current.searchStatus).toBe('idle');
    expect(result.current.searchError).toBe('');
    expect(result.current.weather).toBeNull();
    expect(result.current.weatherStatus).toBe('idle');
    expect(result.current.weatherError).toBe('');
    expect(result.current.selectedCity).toBeNull();
    expect(result.current.units).toBe('metric');
  });
});

describe('useWeatherSearch - city search success', () => {
  it('searches cities and updates search state', async () => {
    vi.mocked(searchCities).mockResolvedValue(cities);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.handleSearch('Kyiv', 'metric');
    });

    expect(result.current.units).toBe('metric');

    await waitFor(() => {
      expect(result.current.searchStatus).toBe('success');
    });

    expect(searchCities).toHaveBeenCalledWith('Kyiv', expect.any(AbortSignal));
    expect(result.current.cities).toEqual(cities);
    expect(result.current.searchError).toBe('');
  });

  it('updates units when searching with imperial units', async () => {
    vi.mocked(searchCities).mockResolvedValue(cities);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.handleSearch('London', 'imperial');
    });

    await waitFor(() => {
      expect(result.current.searchStatus).toBe('success');
    });

    expect(result.current.units).toBe('imperial');
    expect(searchCities).toHaveBeenCalledWith('London', expect.any(AbortSignal));
  });
});

describe('useWeatherSearch - city search errors', () => {
  it('handles city search errors', async () => {
    vi.mocked(searchCities).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.handleSearch('Unknown', 'metric');
    });

    await waitFor(() => {
      expect(result.current.searchStatus).toBe('error');
    });

    expect(result.current.searchError).toBe('Unable to search for cities. Please try again.');
    expect(result.current.cities).toEqual([]);
  });
});

describe('useWeatherSearch - city selection', () => {
  it('clears the cities list after selecting a city', async () => {
    vi.mocked(searchCities).mockResolvedValue(cities);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.handleSearch('Kyiv', 'metric');
    });

    await waitFor(() => {
      expect(result.current.cities).toEqual(cities);
    });

    act(() => {
      result.current.selectCity(cities[0]);
    });

    expect(result.current.cities).toEqual([]);
    expect(result.current.searchStatus).toBe('idle');
    expect(result.current.searchError).toBe('');
    expect(result.current.selectedCity).toEqual(cities[0]);
    await waitFor(() => {
      expect(result.current.weatherStatus).toBe('success');
    });
  });
});

describe('useWeatherSearch - weather loading success', () => {
  it('loads weather for the selected city', async () => {
    vi.mocked(fetchWeather).mockResolvedValue(weather);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.selectCity(cities[0]);
    });

    await waitFor(() => {
      expect(result.current.weatherStatus).toBe('success');
    });

    expect(fetchWeather).toHaveBeenCalledWith(
      cities[0].latitude,
      cities[0].longitude,
      expect.any(AbortSignal),
    );
    expect(result.current.selectedCity).toEqual(cities[0]);
    expect(result.current.weather).toEqual(weather);
    expect(result.current.weatherError).toBe('');
  });
});

describe('useWeatherSearch - weather loading errors', () => {
  it('handles weather loading errors', async () => {
    vi.mocked(fetchWeather).mockRejectedValue(new Error('Network error'));

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.selectCity(cities[0]);
    });

    await waitFor(() => {
      expect(result.current.weatherStatus).toBe('error');
    });

    expect(result.current.weather).toBeNull();
    expect(result.current.weatherError).toBe('Unable to load weather data. Please try again.');
  });
});

describe('useWeatherSearch - state reset', () => {
  it('clears weather when a new search starts', async () => {
    vi.mocked(fetchWeather).mockResolvedValue(weather);
    vi.mocked(searchCities).mockResolvedValue(cities);
    vi.mocked(fetchWeather).mockResolvedValue(weather);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.selectCity(cities[0]);
    });

    await waitFor(() => {
      expect(result.current.weatherStatus).toBe('success');
    });

    act(() => {
      result.current.handleSearch('London', 'imperial');
    });

    await waitFor(() => {
      expect(result.current.searchStatus).toBe('success');
    });

    expect(result.current.weather).toBeNull();
    expect(result.current.weatherStatus).toBe('idle');
    expect(result.current.weatherError).toBe('');
    expect(result.current.selectedCity).toBeNull();
    expect(result.current.units).toBe('imperial');
  });
});

describe('useWeatherSearch - search cancellation', () => {
  it('aborts the previous city search when a new search starts', async () => {
    vi.mocked(searchCities)
      .mockImplementationOnce(
        (_city, signal) =>
          new Promise((_resolve, reject) => {
            signal?.addEventListener('abort', () => {
              reject(new DOMException('Aborted', 'AbortError'));
            });
          }),
      )
      .mockResolvedValueOnce(cities);

    const { result } = renderHook(() => useWeatherSearch());

    act(() => {
      result.current.handleSearch('Kyiv', 'metric');
    });

    await waitFor(() => {
      expect(searchCities).toHaveBeenCalledTimes(1);
    });

    const firstSignal = vi.mocked(searchCities).mock.calls[0][1];

    act(() => {
      result.current.handleSearch('Lviv', 'metric');
    });

    await waitFor(() => {
      expect(result.current.searchStatus).toBe('success');
    });

    expect(firstSignal?.aborted).toBe(true);
    expect(searchCities).toHaveBeenCalledTimes(2);
    expect(result.current.cities).toEqual(cities);
  });
});
