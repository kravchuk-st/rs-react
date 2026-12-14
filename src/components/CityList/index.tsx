import type { CityListProps } from '../../types';
import styles from './style.module.scss';

export function CityList({ cities, onSelect }: CityListProps) {
  if (cities.length === 0) return null;

  return (
    <section>
      <h2 className={styles.title}>Select a city</h2>

      <ul className={styles.list}>
        {cities.map((city) => (
          <li key={city.id}>
            <button type="button" onClick={() => onSelect(city)}>
              {city.name}
              {city.admin1 ? `, ${city.admin1}` : ''}
              {`, ${city.country}`}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
