import type { Units } from '../types';

export function convertTemperature(tempC: number, units: Units): number {
  return units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;
}

export function convertWindSpeed(speedKmh: number, units: Units): number {
  return units === 'imperial' ? speedKmh * 0.621371 : speedKmh;
}

export function getWeatherDescription(code: number): string {
  if (code === 0) return 'Clear sky';
  if (code === 1) return 'Mainly clear';
  if (code === 2) return 'Partly cloudy';
  if (code === 3) return 'Overcast';

  if ([45, 48].includes(code)) return 'Fog';

  if ([51, 53, 55].includes(code)) return 'Drizzle';
  if ([56, 57].includes(code)) return 'Freezing drizzle';

  if ([61, 63, 65].includes(code)) return 'Rain';
  if ([66, 67].includes(code)) return 'Freezing rain';

  if ([71, 73, 75, 77].includes(code)) return 'Snow';

  if ([80, 81, 82].includes(code)) return 'Rain showers';
  if ([85, 86].includes(code)) return 'Snow showers';

  if (code === 95) return 'Thunderstorm';
  if ([96, 99].includes(code)) return 'Thunderstorm with hail';

  return 'Unknown conditions';
}
