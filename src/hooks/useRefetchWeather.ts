import { useEffect, useState, type Dispatch } from 'react';
import { fetchWeather } from '../services/weather';
import type { SavedLocation, SavedLocationsAction } from '../types';

export const REFETCH_ERROR_MESSAGE = 'Unable to refresh weather. Please try again.';

export function useRefetchWeather(
  { id, latitude, longitude }: Pick<SavedLocation, 'id' | 'latitude' | 'longitude'>,
  dispatch: Dispatch<SavedLocationsAction>,
) {
  const [refetchCount, setRefetchCount] = useState(0);

  useEffect(() => {
    // 0 means "no refetch requested yet": the cached weather is shown as is.
    if (refetchCount === 0) return;

    const controller = new AbortController();

    async function refetch() {
      dispatch({ type: 'refetch_started', id });

      try {
        const result = await fetchWeather(latitude, longitude, controller.signal);

        if (controller.signal.aborted) return;

        dispatch({
          type: 'refetch_succeeded',
          id,
          weather: { tempC: result.temperatureC, code: result.code, fetchedAt: Date.now() },
        });
      } catch {
        if (controller.signal.aborted) return;

        dispatch({ type: 'refetch_failed', id, error: REFETCH_ERROR_MESSAGE });
      }
    }

    void refetch();

    return () => controller.abort();
  }, [refetchCount, id, latitude, longitude, dispatch]);

  return () => setRefetchCount((count) => count + 1);
}
