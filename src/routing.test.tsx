import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { mockApi } from './test/mockApi';
import { renderRoutes } from './test/renderRoutes';

describe('routing shell', () => {
  beforeEach(() => {
    mockApi();
  });

  it('redirects / to the first page of the list', async () => {
    const router = renderRoutes('/');
    expect(await screen.findByRole('link', { name: /Rick Variant 1/u })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1');
  });

  it('renders the About page from the navigation', async () => {
    const user = userEvent.setup();
    renderRoutes('/characters?page=1');
    await user.click(screen.getByRole('link', { name: 'About' }));
    expect(screen.getByRole('heading', { name: 'About' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /RS School React course/iu })).toHaveAttribute(
      'href',
      expect.stringContaining('rs.school'),
    );
    expect(screen.getByRole('link', { name: 'About' })).toHaveClass('nav__link--active');
  });

  it('shows the 404 page for unknown routes and links back to the app', async () => {
    const user = userEvent.setup();
    const router = renderRoutes('/definitely/not/here');
    expect(screen.getByRole('heading', { name: /404/u })).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /back to the catalog/iu }));
    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1');
    expect(await screen.findByRole('link', { name: /Rick Variant 1/u })).toBeInTheDocument();
  });
});
