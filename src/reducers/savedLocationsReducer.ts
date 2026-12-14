import type { SavedLocation, SavedLocationsAction } from '../types';

function updateLocation(
  state: SavedLocation[],
  id: string,
  update: (location: SavedLocation) => SavedLocation,
): SavedLocation[] {
  if (!state.some((location) => location.id === id)) {
    return state;
  }

  return state.map((location) => (location.id === id ? update(location) : location));
}

export function savedLocationsReducer(
  state: SavedLocation[],
  action: SavedLocationsAction,
): SavedLocation[] {
  switch (action.type) {
    case 'added': {
      if (state.some((location) => location.id === action.location.id)) {
        return state;
      }

      return [...state, action.location];
    }

    case 'removed': {
      return state.filter((location) => location.id !== action.id);
    }

    case 'refetch_started': {
      return updateLocation(state, action.id, (location) => ({
        ...location,
        status: 'loading',
        error: undefined,
      }));
    }

    case 'refetch_succeeded': {
      return updateLocation(state, action.id, (location) => ({
        ...location,
        weather: action.weather,
        status: 'success',
        error: undefined,
      }));
    }

    case 'refetch_failed': {
      return updateLocation(state, action.id, (location) => ({
        ...location,
        status: 'error',
        error: action.error,
      }));
    }

    default: {
      return state;
    }
  }
}

// A request that was in flight when the page closed will never finish, so don't restore "loading".
export function restoreLocations(locations: SavedLocation[]): SavedLocation[] {
  return locations.map((location) =>
    location.status === 'loading' ? { ...location, status: 'idle' } : location,
  );
}
