import type { Units, WeatherData } from '../../types';
import { convertTemperature, convertWindSpeed, getWeatherDescription } from '../../utils/weather';
import styles from './style.module.scss';

interface WeatherCardProps {
  city: string;
  weather: WeatherData;
  units: Units;
}

export function WeatherCard({ city, weather, units }: WeatherCardProps) {
  const temperature = convertTemperature(weather.temperatureC, units);
  const feelsLike = convertTemperature(weather.feelsLikeC, units);
  const minTemperature = convertTemperature(weather.minTempC, units);
  const maxTemperature = convertTemperature(weather.maxTempC, units);
  const windSpeed = convertWindSpeed(weather.windSpeedKmh, units);

  const temperatureUnit = units === 'imperial' ? '°F' : '°C';
  const windUnit = units === 'imperial' ? 'mph' : 'km/h';

  const formatTemperature = (value: number) => `${Math.round(value)}${temperatureUnit}`;

  return (
    <article className={styles.card}>
      <h2>{city}</h2>

      <p>{getWeatherDescription(weather.code)}</p>

      <p className={styles.card__temperature}>{formatTemperature(temperature)}</p>

      <p>Feels like: {formatTemperature(feelsLike)}</p>

      <p>
        Min: {formatTemperature(minTemperature)}
        {' / '}
        Max: {formatTemperature(maxTemperature)}
      </p>

      <p>Humidity: {weather.humidity}%</p>

      <p>
        Wind speed: {Math.round(windSpeed)} {windUnit}
      </p>
    </article>
  );
}
