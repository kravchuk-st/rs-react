import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StrictMode, useReducer } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { savedLocationsReducer } from '../../reducers/savedLocationsReducer';
import { fetchWeather } from '../../services/weather';
import type { SavedLocation, WeatherData } from '../../types';
import { SavedLocations } from './index';

vi.mock('../../services/weather', () => ({
  fetchWeather: vi.fn(),
}));

const kyiv: SavedLocation = {
  id: '1',
  name: 'Kyiv, Ukraine',
  latitude: 50.45,
  longitude: 30.52,
  units: 'metric',
  weather: { tempC: 15, code: 2, fetchedAt: Date.UTC(2026, 11, 14, 12, 0) },
  status: 'success',
};

const lviv: SavedLocation = {
  id: '2',
  name: 'Lviv, Ukraine',
  latitude: 49.84,
  longitude: 24.03,
  units: 'imperial',
  weather: { tempC: 10, code: 63, fetchedAt: Date.UTC(2026, 11, 14, 12, 0) },
  status: 'success',
};

const freshWeather: WeatherData = {
  temperatureC: 20,
  feelsLikeC: 19,
  minTempC: 12,
  maxTempC: 22,
  humidity: 50,
  windSpeedKmh: 8,
  code: 0,
};

// Runs the real reducer so the tests check what the user sees, not the dispatched actions.
function Harness({ initial }: { initial: SavedLocation[] }) {
  const [locations, dispatch] = useReducer(savedLocationsReducer, initial);

  return <SavedLocations locations={locations} dispatch={dispatch} />;
}

function createDeferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason: Error) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

beforeEach(() => {
  vi.resetAllMocks();
});

describe('SavedLocations - rendering', () => {
  it('shows a hint when there are no saved locations', () => {
    render(<Harness initial={[]} />);

    expect(screen.getByRole('heading', { name: 'Saved locations' })).toBeInTheDocument();
    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('lists every saved location with its cached weather', () => {
    render(<Harness initial={[kyiv, lviv]} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('heading', { name: 'Kyiv, Ukraine' })).toBeInTheDocument();
    expect(screen.getByText(/15°C/u)).toHaveTextContent('Partly cloudy');
    expect(screen.getAllByText(/updated/u)).toHaveLength(2);
  });

  it('displays temperatures in the units chosen for each location', () => {
    render(<Harness initial={[lviv]} />);

    expect(screen.getByText(/50°F/u)).toHaveTextContent('Rain');
  });

  it('shows a location without cached weather but with actions', () => {
    const { weather: _weather, ...withoutWeather } = kyiv;

    render(<Harness initial={[{ ...withoutWeather, status: 'idle' }]} />);

    expect(screen.queryByText(/°C/u)).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' })).toBeEnabled();
  });

  it('shows the stored error message for a failed location', () => {
    render(<Harness initial={[{ ...kyiv, status: 'error', error: 'Previous failure' }]} />);

    expect(screen.getByRole('alert')).toHaveTextContent('Previous failure');
  });
});

describe('SavedLocations - remove', () => {
  it('removes only the chosen location', () => {
    render(<Harness initial={[kyiv, lviv]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Remove Kyiv, Ukraine' }));

    expect(screen.queryByRole('heading', { name: 'Kyiv, Ukraine' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Lviv, Ukraine' })).toBeInTheDocument();
  });

  it('shows the hint again after the last location is removed', () => {
    render(<Harness initial={[kyiv]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Remove Kyiv, Ukraine' }));

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });
});

describe('SavedLocations - refetch', () => {
  it('does not request anything until the user asks', () => {
    render(<Harness initial={[kyiv]} />);

    expect(fetchWeather).not.toHaveBeenCalled();
  });

  it('refreshes the weather for one location', async () => {
    vi.mocked(fetchWeather).mockResolvedValue(freshWeather);

    render(<Harness initial={[kyiv, lviv]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));

    await waitFor(() => {
      expect(screen.getByText(/20°C/u)).toHaveTextContent('Clear sky');
    });

    expect(fetchWeather).toHaveBeenCalledOnce();
    expect(fetchWeather).toHaveBeenCalledWith(50.45, 30.52, expect.any(AbortSignal));
    expect(screen.getByText(/50°F/u)).toBeInTheDocument();
  });
});

describe('SavedLocations - refetch loading and errors', () => {
  it('shows a loading state and blocks repeated clicks while fetching', async () => {
    const deferred = createDeferred<WeatherData>();
    vi.mocked(fetchWeather).mockReturnValue(deferred.promise);

    render(<Harness initial={[kyiv]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));

    expect(await screen.findByText('Refreshing weather...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' })).toBeDisabled();

    await act(async () => {
      deferred.resolve(freshWeather);
      await deferred.promise;
    });

    expect(screen.queryByText('Refreshing weather...')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' })).toBeEnabled();
  });

  it('shows a readable error and keeps the cached weather when the request fails', async () => {
    vi.mocked(fetchWeather).mockRejectedValue(new Error('Network error'));

    render(<Harness initial={[kyiv]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to refresh weather. Please try again.',
    );
    expect(screen.getByText(/15°C/u)).toBeInTheDocument();
  });
});

describe('SavedLocations - refetch retries', () => {
  it('clears the error after a successful retry', async () => {
    vi.mocked(fetchWeather).mockRejectedValueOnce(new Error('Network error'));
    vi.mocked(fetchWeather).mockResolvedValueOnce(freshWeather);

    render(<Harness initial={[kyiv]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));
    await screen.findByRole('alert');

    fireEvent.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));

    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(screen.getByText(/20°C/u)).toBeInTheDocument();
  });

  it('sends a single request per click even in StrictMode', async () => {
    vi.mocked(fetchWeather).mockResolvedValue(freshWeather);

    render(
      <StrictMode>
        <Harness initial={[kyiv]} />
      </StrictMode>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));

    await screen.findByText(/20°C/u);

    expect(fetchWeather).toHaveBeenCalledOnce();
  });
});

describe('SavedLocations - refetch cleanup', () => {
  it('aborts the request when the location is removed mid-flight', async () => {
    const deferred = createDeferred<WeatherData>();
    vi.mocked(fetchWeather).mockReturnValue(deferred.promise);

    render(<Harness initial={[kyiv]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));
    await screen.findByText('Refreshing weather...');

    const signal = vi.mocked(fetchWeather).mock.calls[0][2];

    fireEvent.click(screen.getByRole('button', { name: 'Remove Kyiv, Ukraine' }));

    expect(signal?.aborted).toBe(true);

    await act(async () => {
      deferred.resolve(freshWeather);
      await deferred.promise;
    });

    expect(screen.getByText('No saved locations yet.')).toBeInTheDocument();
  });

  it('ignores a late failure after the component was unmounted', async () => {
    const deferred = createDeferred<WeatherData>();
    vi.mocked(fetchWeather).mockReturnValue(deferred.promise);

    const { unmount } = render(<Harness initial={[kyiv]} />);

    fireEvent.click(screen.getByRole('button', { name: 'Refetch Kyiv, Ukraine' }));
    await screen.findByText('Refreshing weather...');

    unmount();

    await act(async () => {
      deferred.reject(new Error('Too late'));
      await deferred.promise.catch(() => {});
    });

    expect(fetchWeather).toHaveBeenCalledOnce();
  });
});
