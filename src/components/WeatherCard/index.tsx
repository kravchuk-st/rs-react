import type { Units, WeatherData } from '../../types';
import styles from './style.module.scss';

interface WeatherCardProps {
  city: string;
  weather: WeatherData;
  units: Units;
}

function convertTemperature(tempC: number, units: Units): number {
  return units === 'imperial' ? (tempC * 9) / 5 + 32 : tempC;
}

function convertWindSpeed(speedKmh: number, units: Units): number {
  return units === 'imperial' ? speedKmh * 0.621371 : speedKmh;
}

function getWeatherDescription(code: number): string {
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
