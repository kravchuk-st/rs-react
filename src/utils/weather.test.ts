import { describe, expect, it } from 'vitest';
import { convertTemperature, convertWindSpeed, getWeatherDescription } from './weather';

describe('convertTemperature', () => {
  it('keeps Celsius for metric units', () => {
    expect(convertTemperature(20, 'metric')).toBe(20);
  });

  it('converts Celsius to Fahrenheit for imperial units', () => {
    expect(convertTemperature(0, 'imperial')).toBe(32);
    expect(convertTemperature(100, 'imperial')).toBe(212);
    expect(convertTemperature(-40, 'imperial')).toBe(-40);
  });
});

describe('convertWindSpeed', () => {
  it('keeps km/h for metric units', () => {
    expect(convertWindSpeed(10, 'metric')).toBe(10);
  });

  it('converts km/h to mph for imperial units', () => {
    expect(convertWindSpeed(100, 'imperial')).toBeCloseTo(62.1371);
  });
});

describe('getWeatherDescription', () => {
  it.each([
    [0, 'Clear sky'],
    [1, 'Mainly clear'],
    [2, 'Partly cloudy'],
    [3, 'Overcast'],
    [45, 'Fog'],
    [53, 'Drizzle'],
    [57, 'Freezing drizzle'],
    [63, 'Rain'],
    [67, 'Freezing rain'],
    [75, 'Snow'],
    [81, 'Rain showers'],
    [86, 'Snow showers'],
    [95, 'Thunderstorm'],
    [99, 'Thunderstorm with hail'],
    [1234, 'Unknown conditions'],
  ])('describes code %i as "%s"', (code, description) => {
    expect(getWeatherDescription(code)).toBe(description);
  });
});
