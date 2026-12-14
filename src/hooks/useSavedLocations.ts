import { useEffect, useReducer } from 'react';
import { restoreLocations, savedLocationsReducer } from '../reducers/savedLocationsReducer';
import type { SavedLocation, Status, Units } from '../types';
import { useLocalStorage } from './useLocalStorage';

export const SAVED_LOCATIONS_KEY = 'weather-dashboard:saved-locations';

const UNITS: readonly string[] = ['metric', 'imperial'] satisfies Units[];
const STATUSES: readonly string[] = ['idle', 'loading', 'success', 'error'] satisfies Status[];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isSavedLocation(value: unknown): value is SavedLocation {
  if (!isRecord(value)) return false;

  const { id, name, latitude, longitude, units, status, weather } = value;

  const hasValidWeather =
    weather === undefined ||
    (isRecord(weather) &&
      typeof weather.tempC === 'number' &&
      typeof weather.code === 'number' &&
      typeof weather.fetchedAt === 'number');

  return (
    typeof id === 'string' &&
    typeof name === 'string' &&
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    typeof units === 'string' &&
    UNITS.includes(units) &&
    typeof status === 'string' &&
    STATUSES.includes(status) &&
    hasValidWeather
  );
}

function isSavedLocationList(value: unknown): value is SavedLocation[] {
  return Array.isArray(value) && value.every((item) => isSavedLocation(item));
}

export function useSavedLocations() {
  const [storedLocations, setStoredLocations] = useLocalStorage<SavedLocation[]>(
    SAVED_LOCATIONS_KEY,
    [],
    isSavedLocationList,
  );

  const [locations, dispatch] = useReducer(
    savedLocationsReducer,
    storedLocations,
    restoreLocations,
  );

  useEffect(() => {
    setStoredLocations(locations);
  }, [locations, setStoredLocations]);

  return { locations, dispatch };
}
