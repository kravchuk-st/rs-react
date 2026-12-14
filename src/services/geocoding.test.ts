import { afterEach, describe, expect, it, vi } from 'vitest';
import { searchCities } from './geocoding';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('searchCities - query validation', () => {
  it('returns an empty array for a query shorter than 2 characters', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const result = await searchCities(' K ');

    expect(result).toEqual([]);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('searchCities - request parameters', () => {
  it('trims the query and sends a request with correct parameters', async () => {
    const cities = [
      {
        id: 703448,
        name: 'Kyiv',
        latitude: 50.45,
        longitude: 30.52,
        country: 'Ukraine',
      },
    ];

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ results: cities }),
    });

    vi.stubGlobal('fetch', fetchMock);

    const result = await searchCities('  Kyiv  ');

    expect(result).toEqual(cities);
    expect(fetchMock).toHaveBeenCalledOnce();

    const [url] = fetchMock.mock.calls[0] as [string];

    expect(url).toContain('name=Kyiv');
    expect(url).toContain('count=10');
    expect(url).toContain('language=en');
    expect(url).toContain('format=json');
  });
});

describe('searchCities - API responses', () => {
  it('returns an empty array when API response has no results', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({}),
    });

    vi.stubGlobal('fetch', fetchMock);

    const result = await searchCities('Kyiv');

    expect(result).toEqual([]);
  });

  it('throws an error when the API responds with a non-OK status', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(searchCities('Kyiv')).rejects.toThrow('Geocoding request failed: 500');
  });
});

describe('searchCities - abort signal', () => {
  it('passes AbortSignal to fetch', async () => {
    const controller = new AbortController();

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ results: [] }),
    });

    vi.stubGlobal('fetch', fetchMock);

    await searchCities('Kyiv', controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { signal: controller.signal });
  });
});

describe('searchCities - network errors', () => {
  it('propagates network errors', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network error'));

    vi.stubGlobal('fetch', fetchMock);

    await expect(searchCities('Kyiv')).rejects.toThrow('Network error');
  });
});
