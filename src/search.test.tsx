import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockApi } from './test/mockApi';
import { renderRoutes } from './test/renderRoutes';

describe('search in the URL', () => {
  beforeEach(() => {
    mockApi();
  });

  it('puts the term in the URL and resets the page to 1', async () => {
    const user = userEvent.setup();
    const router = renderRoutes('/characters?page=2');
    await screen.findByText('Page 2 of 3');

    await user.type(screen.getByRole('searchbox', { name: /search by name/iu }), 'rick');
    await user.click(screen.getByRole('button', { name: 'Search' }));

    expect(router.state.location.search).toBe('?page=1&search=rick');
    expect(await screen.findByText('Page 1 of 1')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
  });

  it('restores the input from the URL and filters on load', async () => {
    renderRoutes('/characters?page=1&search=rick');
    expect(await screen.findByRole('link', { name: /Rick Variant 2/u })).toBeInTheDocument();
    expect(screen.getByRole('searchbox')).toHaveValue('rick');
  });

  it('keeps the search term while paginating', async () => {
    const user = userEvent.setup();
    const router = renderRoutes('/characters?page=1&search=character');
    await screen.findByText('Page 1 of 3');
    await user.click(screen.getByRole('link', { name: 'Next' }));
    expect(router.state.location.search).toBe('?page=2&search=character');
  });

  it('shows an empty state when nothing matches', async () => {
    const user = userEvent.setup();
    renderRoutes('/characters?page=1');
    await screen.findByText('Page 1 of 3');
    await user.type(screen.getByRole('searchbox'), 'zzz{Enter}');
    expect(await screen.findByText('No characters found.')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /first page/iu })).not.toBeInTheDocument();
  });

  it('clears the filter when the search is submitted empty', async () => {
    const user = userEvent.setup();
    const router = renderRoutes('/characters?page=1&search=rick');
    await screen.findByText('Page 1 of 1');
    await user.clear(screen.getByRole('searchbox'));
    await user.click(screen.getByRole('button', { name: 'Search' }));
    expect(router.state.location.search).toBe('?page=1');
    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
  });
});
