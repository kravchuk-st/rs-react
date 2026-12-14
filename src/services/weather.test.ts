import { afterEach, describe, expect, it, vi } from 'vitest';
import { fetchWeather } from './weather';

const validResponse = {
  current: {
    temperature_2m: 20,
    apparent_temperature: 19,
    relative_humidity_2m: 65,
    wind_speed_10m: 12,
    weather_code: 1,
  },
  daily: {
    temperature_2m_min: [17],
    temperature_2m_max: [23],
  },
};

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('fetchWeather - coordinate validation', () => {
  it('throws an error for invalid coordinates', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchWeather(NaN, 30)).rejects.toThrow('Invalid location coordinates');

    await expect(fetchWeather(50, Infinity)).rejects.toThrow('Invalid location coordinates');

    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('fetchWeather - successful request', () => {
  it('fetches weather and maps API response correctly', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(validResponse),
    });

    vi.stubGlobal('fetch', fetchMock);

    const result = await fetchWeather(50.45, 30.52);

    expect(result).toEqual({
      temperatureC: 20,
      feelsLikeC: 19,
      minTempC: 17,
      maxTempC: 23,
      humidity: 65,
      windSpeedKmh: 12,
      code: 1,
    });

    expect(fetchMock).toHaveBeenCalledOnce();

    const [url] = fetchMock.mock.calls[0] as [string];

    expect(url).toContain('latitude=50.45');
    expect(url).toContain('longitude=30.52');
    expect(url).toContain('current=');
    expect(url).toContain('daily=');
    expect(url).toContain('timezone=auto');
    expect(url).toContain('forecast_days=1');
  });

  it('passes AbortSignal to fetch', async () => {
    const controller = new AbortController();

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(validResponse),
    });

    vi.stubGlobal('fetch', fetchMock);

    await fetchWeather(50.45, 30.52, controller.signal);

    expect(fetchMock).toHaveBeenCalledWith(expect.any(String), { signal: controller.signal });
  });
});

describe('fetchWeather - request errors', () => {
  it('throws an error when the API responds with a non-OK status', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchWeather(50.45, 30.52)).rejects.toThrow('Weather request failed: 500');
  });

  it('propagates network errors', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new Error('Network error'));

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchWeather(50.45, 30.52)).rejects.toThrow('Network error');
  });
});

describe('fetchWeather - invalid API response', () => {
  it('throws an error when response is null', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(null),
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchWeather(50.45, 30.52)).rejects.toThrow('Invalid weather API response');
  });

  it.each([
    ['missing current data', { daily: validResponse.daily }],
    ['missing daily data', { current: validResponse.current }],
  ])('throws an error for %s', async (_description, response) => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(response),
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchWeather(50.45, 30.52)).rejects.toThrow('Weather data is missing');
  });
});

describe('fetchWeather - incomplete current data', () => {
  it.each([
    ['temperature', { temperature_2m: undefined }],
    ['apparent temperature', { apparent_temperature: undefined }],
    ['humidity', { relative_humidity_2m: undefined }],
    ['wind speed', { wind_speed_10m: undefined }],
    ['weather code', { weather_code: undefined }],
  ])('throws an error when %s is missing', async (_description, field) => {
    const response = {
      ...validResponse,
      current: {
        ...validResponse.current,
        ...field,
      },
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(response),
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchWeather(50.45, 30.52)).rejects.toThrow(
      'Weather API returned incomplete data',
    );
  });
});

describe('fetchWeather - incomplete daily data', () => {
  it.each([
    ['minimum temperature', { temperature_2m_min: [] }],
    ['maximum temperature', { temperature_2m_max: [] }],
    ['missing minimum temperatures', { temperature_2m_min: undefined }],
    ['missing maximum temperatures', { temperature_2m_max: undefined }],
  ])('throws an error for invalid %s', async (_description, field) => {
    const response = {
      ...validResponse,
      daily: {
        ...validResponse.daily,
        ...field,
      },
    };

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(response),
    });

    vi.stubGlobal('fetch', fetchMock);

    await expect(fetchWeather(50.45, 30.52)).rejects.toThrow(
      'Weather API returned incomplete data',
    );
  });
});
