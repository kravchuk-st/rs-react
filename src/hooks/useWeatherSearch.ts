import { useEffect, useState } from 'react';
import { searchCities } from '../services/geocoding';
import { fetchWeather } from '../services/weather';
import type { GeocodingResult, SearchRequest, Status, Units, WeatherData } from '../types';

function useCitySearch(searchRequest: SearchRequest | null) {
  const [cities, setCities] = useState<GeocodingResult[]>([]);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!searchRequest) return;

    const request = searchRequest;
    const controller = new AbortController();

    async function loadCities() {
      setStatus('loading');
      setCities([]);
      setError('');

      try {
        const results = await searchCities(request.city, controller.signal);

        if (controller.signal.aborted) return;

        setCities(results);
        setStatus('success');
      } catch {
        if (controller.signal.aborted) return;

        setStatus('error');
        setError('Unable to search for cities. Please try again.');
      }
    }

    void loadCities();

    return () => controller.abort();
  }, [searchRequest]);

  function clearCities() {
    setCities([]);
    setStatus('idle');
    setError('');
  }

  return { cities, searchStatus: status, searchError: error, clearCities };
}

function useCityWeather(selectedCity: GeocodingResult | null) {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [error, setError] = useState('');

  function clearWeather() {
    setWeather(null);
    setStatus('idle');
    setError('');
  }

  useEffect(() => {
    if (!selectedCity) return;

    const city = selectedCity;
    const controller = new AbortController();

    async function loadWeather() {
      setStatus('loading');
      setWeather(null);
      setError('');

      try {
        const result = await fetchWeather(city.latitude, city.longitude, controller.signal);

        if (controller.signal.aborted) return;

        setWeather(result);
        setStatus('success');
      } catch {
        if (controller.signal.aborted) return;

        setStatus('error');
        setError('Unable to load weather data. Please try again.');
      }
    }

    void loadWeather();

    return () => controller.abort();
  }, [selectedCity]);

  return {
    weather,
    weatherStatus: status,
    weatherError: error,
    clearWeather,
  };
}

export function useWeatherSearch() {
  const [searchRequest, setSearchRequest] = useState<SearchRequest | null>(null);
  const [selectedCity, setSelectedCity] = useState<GeocodingResult | null>(null);
  const [units, setUnits] = useState<Units>('metric');

  const citySearch = useCitySearch(searchRequest);
  const cityWeather = useCityWeather(selectedCity);

  function handleSearch(city: string, selectedUnits: Units) {
    setSearchRequest({ city, units: selectedUnits });
    setUnits(selectedUnits);
    setSelectedCity(null);
    cityWeather.clearWeather();
  }

  function handleSelectCity(city: GeocodingResult) {
    setSelectedCity(city);
    citySearch.clearCities();
  }

  return {
    ...citySearch,
    ...cityWeather,
    selectedCity,
    units,
    handleSearch,
    selectCity: handleSelectCity,
  };
}
