import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SearchBar } from './index';

describe('SearchBar - rendering and input', () => {
  it('renders input, units selector and submit button', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    expect(screen.getByLabelText('City')).toBeInTheDocument();
    expect(screen.getByLabelText('Units')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Search' })).toBeInTheDocument();
  });

  it('updates city input value', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    const input = screen.getByLabelText('City');

    fireEvent.change(input, { target: { value: 'Kyiv' } });

    expect(input).toHaveValue('Kyiv');
  });

  it('updates selected units', () => {
    render(<SearchBar onSearch={vi.fn()} />);

    const select = screen.getByLabelText('Units');

    fireEvent.change(select, { target: { value: 'imperial' } });

    expect(select).toHaveValue('imperial');
  });
});

describe('SearchBar - search submission', () => {
  it('calls onSearch with trimmed city and metric units', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByLabelText('City'), {
      target: { value: '  Kyiv  ' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('Kyiv', 'metric');
  });

  it('calls onSearch with imperial units', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByLabelText('City'), {
      target: { value: 'London' },
    });

    fireEvent.change(screen.getByLabelText('Units'), {
      target: { value: 'imperial' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).toHaveBeenCalledWith('London', 'imperial');
  });
});

describe('SearchBar - validation', () => {
  it('does not call onSearch when city input is empty', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });

  it('does not call onSearch when city contains only spaces', () => {
    const onSearch = vi.fn();

    render(<SearchBar onSearch={onSearch} />);

    fireEvent.change(screen.getByLabelText('City'), {
      target: { value: '   ' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Search' }));

    expect(onSearch).not.toHaveBeenCalled();
  });
});
