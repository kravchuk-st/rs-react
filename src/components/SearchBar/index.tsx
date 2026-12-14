import { useState, type SubmitEvent } from 'react';
import type { Units } from '../../types';
import styles from './style.module.scss';

interface SearchBarProps {
  onSearch: (city: string, units: Units) => void;
}

export function SearchBar({ onSearch }: SearchBarProps) {
  const [city, setCity] = useState('');
  const [units, setUnits] = useState<Units>('metric');

  const handleSubmit = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const trimmedCity = city.trim();

    if (!trimmedCity) {
      return;
    }

    onSearch(trimmedCity, units);
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label htmlFor="city">City</label>
      <input
        id="city"
        type="text"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        placeholder="Enter city name"
      />

      <label htmlFor="units">Units</label>
      <select id="units" value={units} onChange={(event) => setUnits(event.target.value as Units)}>
        <option value="metric">Metric (°C)</option>
        <option value="imperial">Imperial (°F)</option>
      </select>

      <button className={styles.btn} type="submit">
        Search
      </button>
    </form>
  );
}
