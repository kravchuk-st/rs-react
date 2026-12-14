import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { GeocodingResult, WeatherData } from '../types';
import { createSavedLocation } from './savedLocation';

const city: GeocodingResult = {
  id: 703448,
  name: 'Kyiv',
  latitude: 50.45,
  longitude: 30.52,
  country: 'Ukraine',
};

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
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-12-14T12:00:00Z'));
});

afterEach(() => {
  vi.useRealTimers();
});

describe('createSavedLocation', () => {
  it('builds a saved location with the chosen units and cached weather', () => {
    expect(createSavedLocation(city, weather, 'imperial')).toEqual({
      id: '703448',
      name: 'Kyiv, Ukraine',
      latitude: 50.45,
      longitude: 30.52,
      units: 'imperial',
      weather: { tempC: 15, code: 2, fetchedAt: Date.now() },
      status: 'success',
    });
  });
});
