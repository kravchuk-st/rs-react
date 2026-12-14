import type { Dispatch } from 'react';
import type {
  GeocodingResult,
  SavedLocation,
  SavedLocationsAction,
  Units,
  WeatherData,
} from '../../types';
import { createSavedLocation } from '../../utils/savedLocation';
import { WeatherCard } from '../WeatherCard';
import styles from './style.module.scss';

interface WeatherResultProps {
  city: GeocodingResult;
  weather: WeatherData;
  units: Units;
  locations: SavedLocation[];
  dispatch: Dispatch<SavedLocationsAction>;
}

export function WeatherResult({ city, weather, units, locations, dispatch }: WeatherResultProps) {
  const isSaved = locations.some((location) => location.id === String(city.id));

  return (
    <>
      <WeatherCard city={`${city.name}, ${city.country}`} weather={weather} units={units} />
      <button
        className={styles.btn}
        type="button"
        disabled={isSaved}
        onClick={() =>
          dispatch({ type: 'added', location: createSavedLocation(city, weather, units) })
        }
      >
        {isSaved ? 'Saved' : 'Save location'}
      </button>
    </>
  );
}
