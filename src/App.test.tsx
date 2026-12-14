import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { SAVED_LOCATIONS_KEY } from './hooks/useSavedLocations';
import { searchCities } from './services/geocoding';
import { fetchWeather } from './services/weather';
import type { GeocodingResult, WeatherData } from './types';

vi.mock('./services/geocoding', () => ({
  searchCities: vi.fn(),
}));

vi.mock('./services/weather', () => ({
  fetchWeather: vi.fn(),
}));

const kyiv: GeocodingResult = {
  id: 703_448,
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

async function searchAndSelectKyiv(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('City'), 'Kyiv');
  await user.click(screen.getByRole('button', { name: 'Search' }));
  await user.click(await screen.findByRole('button', { name: 'Kyiv, Ukraine' }));
  await screen.findByRole('heading', { level: 2, name: 'Kyiv, Ukraine' });
}

beforeEach(() => {
  localStorage.clear();
  vi.resetAllMocks();
  vi.mocked(searchCities).mockResolvedValue([kyiv]);
  vi.mocked(fetchWeather).mockResolvedValue(weather);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('App - initial render', () => {
  it('renders the heading and an empty saved list', () => {
    render(<App />);

    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Save location' })).not.toBeInTheDocument();
  });
});

describe('App - search flow', () => {
  it('searches, lets the user pick a city and shows its weather', async () => {
    const user = userEvent.setup();

    render(<App />);
    await searchAndSelectKyiv(user);

    expect(screen.getByText('15°C')).toBeInTheDocument();
    expect(fetchWeather).toHaveBeenCalledWith(50.45, 30.52, expect.any(AbortSignal));
  });

  it('shows a message when no cities are found', async () => {
    vi.mocked(searchCities).mockResolvedValue([]);
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText('City'), 'Nowhere');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByText('No cities found. Try another search.')).toBeInTheDocument();
  });

  it('shows a human-readable error when the city search fails', async () => {
    vi.mocked(searchCities).mockRejectedValue(new Error('Network error'));
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText('City'), 'Kyiv');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to search for cities. Please try again.',
    );
  });

  it('shows a human-readable error when the weather request fails', async () => {
    vi.mocked(fetchWeather).mockRejectedValue(new Error('Network error'));
    const user = userEvent.setup();

    render(<App />);
    await user.type(screen.getByLabelText('City'), 'Kyiv');
    await user.click(screen.getByRole('button', { name: 'Search' }));
    await user.click(await screen.findByRole('button', { name: 'Kyiv, Ukraine' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load weather data. Please try again.',
    );
  });
});

describe('App - saved locations', () => {
  it('saves the current result with the selected units', async () => {
    const user = userEvent.setup();

    render(<App />);
    await user.selectOptions(screen.getByLabelText('Units'), 'imperial');
    await searchAndSelectKyiv(user);
    await user.click(screen.getByRole('button', { name: 'Save location' }));

    const list = screen.getByRole('list');

    expect(within(list).getByRole('heading', { name: 'Kyiv, Ukraine' })).toBeInTheDocument();
    expect(within(list).getByText(/59°F/u)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Saved' })).toBeDisabled();
  });

  it('removes a saved location and lets the user save it again', async () => {
    const user = userEvent.setup();

    render(<App />);
    await searchAndSelectKyiv(user);
    await user.click(screen.getByRole('button', { name: 'Save location' }));
    await user.click(screen.getByRole('button', { name: 'Remove Kyiv, Ukraine' }));

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save location' })).toBeEnabled();
  });
});

describe('App - saved locations refetch and persistence', () => {
  it('refetches a saved location', async () => {
    const user = userEvent.setup();

    render(<App />);
    await searchAndSelectKyiv(user);
    await user.click(screen.getByRole('button', { name: 'Save location' }));

    vi.mocked(fetchWeather).mockResolvedValue({ ...weather, temperatureC: 21, code: 0 });
    await user.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));

    expect(await within(screen.getByRole('list')).findByText(/21°C/u)).toHaveTextContent(
      'Clear sky',
    );
  });

  it('keeps saved locations after a reload', async () => {
    const user = userEvent.setup();

    const first = render(<App />);
    await searchAndSelectKyiv(user);
    await user.click(screen.getByRole('button', { name: 'Save location' }));
    await waitFor(() => {
      expect(localStorage.getItem(SAVED_LOCATIONS_KEY)).toContain('Kyiv, Ukraine');
    });
    first.unmount();

    render(<App />);

    expect(screen.getByRole('heading', { name: 'Kyiv, Ukraine' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' })).toBeInTheDocument();
  });
});

describe('App - error boundary', () => {
  it('shows the fallback when the test button throws and recovers on retry', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();

    render(<App />);
    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.getByRole('heading', { name: /weather dashboard/iu })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByLabelText('City')).toBeInTheDocument();
  });

  it('keeps saved locations when the boundary resets', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();

    render(<App />);
    await searchAndSelectKyiv(user);
    await user.click(screen.getByRole('button', { name: 'Save location' }));
    await user.click(screen.getByRole('button', { name: 'Trigger test error' }));
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('heading', { level: 3, name: 'Kyiv, Ukraine' })).toBeInTheDocument();
  });
});
