import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { WeatherCard } from './index';

const weather = {
  temperatureC: 20,
  feelsLikeC: 19,
  minTempC: 17,
  maxTempC: 23,
  humidity: 65,
  windSpeedKmh: 12,
  code: 1,
};

describe('WeatherCard', () => {
  it('renders city and weather description', () => {
    render(<WeatherCard city="Kyiv, Ukraine" weather={weather} units="metric" />);

    expect(screen.getByRole('heading', { name: 'Kyiv, Ukraine' })).toBeInTheDocument();
    expect(screen.getByText('Mainly clear')).toBeInTheDocument();
  });

  it('displays temperatures in Celsius and wind speed in km/h', () => {
    render(<WeatherCard city="Kyiv" weather={weather} units="metric" />);

    expect(screen.getByText('20°C')).toBeInTheDocument();
    expect(screen.getByText('Feels like: 19°C')).toBeInTheDocument();
    expect(screen.getByText(/Min: 17°C/u)).toBeInTheDocument();
    expect(screen.getByText(/Max: 23°C/u)).toBeInTheDocument();
    expect(screen.getByText('Wind speed: 12 km/h')).toBeInTheDocument();
    expect(screen.getByText('Humidity: 65%')).toBeInTheDocument();
  });

  it('converts temperatures and wind speed to imperial units', () => {
    render(<WeatherCard city="London" weather={weather} units="imperial" />);

    expect(screen.getByText('68°F')).toBeInTheDocument();
    expect(screen.getByText('Feels like: 66°F')).toBeInTheDocument();
    expect(screen.getByText(/Min: 63°F/u)).toBeInTheDocument();
    expect(screen.getByText(/Max: 73°F/u)).toBeInTheDocument();
    expect(screen.getByText('Wind speed: 7 mph')).toBeInTheDocument();
  });

  it.each([
    [0, 'Clear sky'],
    [2, 'Partly cloudy'],
    [3, 'Overcast'],
    [45, 'Fog'],
    [51, 'Drizzle'],
    [56, 'Freezing drizzle'],
    [61, 'Rain'],
    [66, 'Freezing rain'],
    [71, 'Snow'],
    [80, 'Rain showers'],
    [85, 'Snow showers'],
    [95, 'Thunderstorm'],
    [96, 'Thunderstorm with hail'],
    [100, 'Unknown conditions'],
  ])('displays correct description for weather code %i', (code, description) => {
    render(<WeatherCard city="Kyiv" weather={{ ...weather, code }} units="metric" />);

    expect(screen.getByText(description)).toBeInTheDocument();
  });
});
