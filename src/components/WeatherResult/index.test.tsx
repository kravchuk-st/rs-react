import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { GeocodingResult, SavedLocation, WeatherData } from '../../types';
import { WeatherResult } from './index';

const city: GeocodingResult = {
  id: 1,
  name: 'Kyiv',
  latitude: 50.45,
  longitude: 30.52,
  country: 'Ukraine',
};

const weather: WeatherData = {
  temperatureC: 15,
  feelsLikeC: 14,
  minTempC: 10,
  maxTempC: 18,
  humidity: 70,
  windSpeedKmh: 12,
  code: 2,
};

const saved: SavedLocation = {
  id: '1',
  name: 'Kyiv, Ukraine',
  latitude: 50.45,
  longitude: 30.52,
  units: 'metric',
  status: 'success',
};

describe('WeatherResult', () => {
  it('shows the weather card with a save button', () => {
    render(
      <WeatherResult
        city={city}
        weather={weather}
        units="metric"
        locations={[]}
        dispatch={vi.fn()}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Kyiv, Ukraine' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save location' })).toBeEnabled();
  });

  it('dispatches "added" with the chosen units when saving', () => {
    const dispatch = vi.fn();

    render(
      <WeatherResult
        city={city}
        weather={weather}
        units="imperial"
        locations={[]}
        dispatch={dispatch}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Save location' }));

    expect(dispatch).toHaveBeenCalledOnce();
    expect(dispatch).toHaveBeenCalledWith({
      type: 'added',
      location: expect.objectContaining({ id: '1', name: 'Kyiv, Ukraine', units: 'imperial' }),
    });
  });
});

describe('WeatherResult - already saved', () => {
  it('disables the button when the city is already saved', () => {
    render(
      <WeatherResult
        city={city}
        weather={weather}
        units="metric"
        locations={[saved]}
        dispatch={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
  });
});
