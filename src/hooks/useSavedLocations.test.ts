import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import type { SavedLocation } from '../types';
import { SAVED_LOCATIONS_KEY, useSavedLocations } from './useSavedLocations';

const kyiv: SavedLocation = {
  id: '1',
  name: 'Kyiv, Ukraine',
  latitude: 50.45,
  longitude: 30.52,
  units: 'metric',
  weather: { tempC: 15, code: 2, fetchedAt: 1000 },
  status: 'success',
};

beforeEach(() => {
  localStorage.clear();
});

describe('useSavedLocations', () => {
  it('starts with an empty list', () => {
    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([]);
  });

  it('restores saved locations from localStorage', () => {
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([kyiv]));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([kyiv]);
  });

  it('does not restore a stuck "loading" status', () => {
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([{ ...kyiv, status: 'loading' }]));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations[0].status).toBe('idle');
  });
});

describe('useSavedLocations - validation and persistence', () => {
  it('restores a location that has no cached weather yet', () => {
    const { weather: _weather, ...withoutWeather } = kyiv;
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify([withoutWeather]));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([withoutWeather]);
  });

  it.each([
    ['not an array', { id: '1' }],
    ['a non-object item', ['text']],
    ['a null item', [null]],
    ['an unknown unit system', [{ ...kyiv, units: 'kelvin' }]],
    ['an unknown status', [{ ...kyiv, status: 'weird' }]],
    ['a non-string id', [{ ...kyiv, id: 1 }]],
    ['malformed weather', [{ ...kyiv, weather: { tempC: 'warm' } }]],
  ])('ignores stored data that is %s', (_label, payload) => {
    localStorage.setItem(SAVED_LOCATIONS_KEY, JSON.stringify(payload));

    const { result } = renderHook(() => useSavedLocations());

    expect(result.current.locations).toEqual([]);
  });

  it('persists changes made through dispatch', () => {
    const { result } = renderHook(() => useSavedLocations());

    act(() => {
      result.current.dispatch({ type: 'added', location: kyiv });
    });

    expect(JSON.parse(localStorage.getItem(SAVED_LOCATIONS_KEY) ?? 'null')).toEqual([kyiv]);

    act(() => {
      result.current.dispatch({ type: 'removed', id: kyiv.id });
    });

    expect(JSON.parse(localStorage.getItem(SAVED_LOCATIONS_KEY) ?? 'null')).toEqual([]);
  });
});
