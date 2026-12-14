import { useRefetchWeather } from '../../hooks/useRefetchWeather';
import type { SavedLocation, SavedLocationsProps } from '../../types';
import { convertTemperature, getWeatherDescription } from '../../utils/weather';
import styles from './style.module.scss';

type SavedLocationItemProps = {
  location: SavedLocation;
} & Pick<SavedLocationsProps, 'dispatch'>;

function formatTime(timestamp: number): string {
  return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function SavedLocationItem({ location, dispatch }: SavedLocationItemProps) {
  const { id, name, units, weather, status, error } = location;
  const refetch = useRefetchWeather(location, dispatch);

  const temperatureUnit = units === 'imperial' ? '°F' : '°C';
  const isLoading = status === 'loading';

  return (
    <li className={styles.item}>
      <div className={styles.item__info}>
        <h3 className={styles.item__name}>{name}</h3>

        {weather && (
          <p>
            {`${Math.round(convertTemperature(weather.tempC, units))}${temperatureUnit}`}
            {' · '}
            {getWeatherDescription(weather.code)}
            <span className={styles.item__time}> (updated {formatTime(weather.fetchedAt)})</span>
          </p>
        )}

        {isLoading && <output>Refreshing weather...</output>}
        {status === 'error' && <p role="alert">{error}</p>}
      </div>

      <div className={styles.item__actions}>
        <button type="button" disabled={isLoading} aria-label={`Refetch ${name}`} onClick={refetch}>
          Refetch
        </button>
        <button
          type="button"
          aria-label={`Remove ${name}`}
          onClick={() => dispatch({ type: 'removed', id })}
        >
          Remove
        </button>
      </div>
    </li>
  );
}

export function SavedLocations({ locations, dispatch }: SavedLocationsProps) {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>Saved locations</h2>

      {locations.length === 0 ? (
        <p>No saved locations yet.</p>
      ) : (
        <ul className={styles.list}>
          {locations.map((location) => (
            <SavedLocationItem key={location.id} location={location} dispatch={dispatch} />
          ))}
        </ul>
      )}
    </section>
  );
}
