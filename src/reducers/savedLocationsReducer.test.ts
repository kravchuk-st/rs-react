import { describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types';
import { restoreLocations, savedLocationsReducer } from './savedLocationsReducer';

const kyiv: SavedLocation = {
  id: '1',
  name: 'Kyiv, Ukraine',
  latitude: 50.45,
  longitude: 30.52,
  units: 'metric',
  weather: { tempC: 15, code: 2, fetchedAt: 1000 },
  status: 'success',
};

const lviv: SavedLocation = {
  id: '2',
  name: 'Lviv, Ukraine',
  latitude: 49.84,
  longitude: 24.03,
  units: 'imperial',
  status: 'idle',
};

describe('savedLocationsReducer - add and remove', () => {
  it('adds a location to the end of the list', () => {
    const state = savedLocationsReducer([kyiv], { type: 'added', location: lviv });

    expect(state).toEqual([kyiv, lviv]);
  });

  it('ignores a location that is already saved', () => {
    const state = [kyiv];

    expect(savedLocationsReducer(state, { type: 'added', location: kyiv })).toBe(state);
  });

  it('removes a location by id', () => {
    expect(savedLocationsReducer([kyiv, lviv], { type: 'removed', id: '1' })).toEqual([lviv]);
  });

  it('does not mutate the previous state', () => {
    const state = [kyiv];

    savedLocationsReducer(state, { type: 'added', location: lviv });
    savedLocationsReducer(state, { type: 'removed', id: '1' });

    expect(state).toEqual([kyiv]);
  });
});

describe('savedLocationsReducer - fetch lifecycle', () => {
  it('moves a location to loading and clears its previous error', () => {
    const failed: SavedLocation = { ...kyiv, status: 'error', error: 'Boom' };

    const [location] = savedLocationsReducer([failed], { type: 'refetch_started', id: '1' });

    expect(location.status).toBe('loading');
    expect(location.error).toBeUndefined();
    expect(location.weather).toEqual(kyiv.weather);
  });

  it('stores fresh weather on success', () => {
    const weather = { tempC: 20, code: 0, fetchedAt: 2000 };
    const loading: SavedLocation = { ...kyiv, status: 'loading' };

    const [location] = savedLocationsReducer([loading], {
      type: 'refetch_succeeded',
      id: '1',
      weather,
    });

    expect(location.status).toBe('success');
    expect(location.weather).toEqual(weather);
    expect(location.error).toBeUndefined();
  });
});

describe('savedLocationsReducer - failures and targeting', () => {
  it('keeps cached weather and stores the message on failure', () => {
    const loading: SavedLocation = { ...kyiv, status: 'loading' };

    const [location] = savedLocationsReducer([loading], {
      type: 'refetch_failed',
      id: '1',
      error: 'Network down',
    });

    expect(location.status).toBe('error');
    expect(location.error).toBe('Network down');
    expect(location.weather).toEqual(kyiv.weather);
  });

  it('only changes the targeted location', () => {
    const state = savedLocationsReducer([kyiv, lviv], { type: 'refetch_started', id: '2' });

    expect(state[0]).toBe(kyiv);
    expect(state[1].status).toBe('loading');
  });

  it('returns the same state for an unknown id', () => {
    const state = [kyiv];

    expect(savedLocationsReducer(state, { type: 'refetch_started', id: 'missing' })).toBe(state);
  });
});

describe('restoreLocations', () => {
  it('resets interrupted loading states to idle', () => {
    const interrupted: SavedLocation = { ...kyiv, status: 'loading' };

    expect(restoreLocations([interrupted, lviv])).toEqual([{ ...kyiv, status: 'idle' }, lviv]);
  });

  it('leaves other statuses untouched', () => {
    const list = [kyiv, lviv];

    expect(restoreLocations(list)).toEqual(list);
  });
});
