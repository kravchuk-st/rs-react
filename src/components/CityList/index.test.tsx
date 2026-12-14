import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CityList } from './index';
import type { GeocodingResult } from '../../types';

const cities: GeocodingResult[] = [
  {
    id: 1,
    name: 'Kyiv',
    latitude: 50.45,
    longitude: 30.52,
    country: 'Ukraine',
    admin1: 'Kyiv City',
  },
  {
    id: 2,
    name: 'Lviv',
    latitude: 49.84,
    longitude: 24.03,
    country: 'Ukraine',
  },
];

describe('CityList', () => {
  it('renders the list of cities', () => {
    render(<CityList cities={cities} onSelect={vi.fn()} />);

    expect(screen.getByRole('heading', { name: 'Select a city' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Kyiv, Kyiv City, Ukraine' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lviv, Ukraine' })).toBeInTheDocument();
  });

  it('calls onSelect with the selected city', () => {
    const onSelect = vi.fn();

    render(<CityList cities={cities} onSelect={onSelect} />);

    fireEvent.click(screen.getByRole('button', { name: 'Kyiv, Kyiv City, Ukraine' }));

    expect(onSelect).toHaveBeenCalledOnce();
    expect(onSelect).toHaveBeenCalledWith(cities[0]);
  });

  it('does not render anything when the city list is empty', () => {
    const { container } = render(<CityList cities={[]} onSelect={vi.fn()} />);

    expect(container.firstChild).toBeNull();
  });

  it('does not display admin1 when it is missing', () => {
    render(<CityList cities={[cities[1]]} onSelect={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Lviv, Ukraine' })).toBeInTheDocument();
  });
});
