import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createDeferred } from './test/deferred';
import { handleApiRequest, mockApi } from './test/mockApi';
import { renderRoutes } from './test/renderRoutes';

describe('master-detail through the Outlet', () => {
  beforeEach(() => {
    mockApi();
  });

  it('selects nothing on first load', async () => {
    renderRoutes('/characters?page=1');
    await screen.findByText('Page 1 of 3');
    const details = screen.getByRole('complementary', { name: /character details/iu });
    expect(within(details).queryByRole('heading')).not.toBeInTheDocument();
  });

  it('opens details beside the list, keeps page and search, and closes them', async () => {
    const user = userEvent.setup();
    const router = renderRoutes('/characters?page=1&search=character');
    await user.click(await screen.findByRole('link', { name: /Character 7/u }));

    expect(router.state.location.pathname).toBe('/characters/7');
    expect(router.state.location.search).toBe('?page=1&search=character');
    const details = screen.getByRole('complementary', { name: /character details/iu });
    expect(
      await within(details).findByRole('heading', { name: 'Character 7' }),
    ).toBeInTheDocument();
    expect(within(details).getByText('Citadel')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Character 7/u })).toHaveClass(
      'character-list__link--active',
    );
    expect(screen.getByRole('link', { name: /Character 8/u })).toBeInTheDocument();

    await user.click(within(details).getByRole('link', { name: 'Close' }));
    expect(router.state.location.pathname).toBe('/characters');
    expect(router.state.location.search).toBe('?page=1&search=character');
    expect(within(details).queryByRole('heading')).not.toBeInTheDocument();
  });

  it('shows a loading indicator while the details load', async () => {
    const detail = createDeferred();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: URL | string) => {
        const url = input instanceof URL ? input : new URL(input);
        if (url.pathname.endsWith('/character/3')) {
          await detail.promise;
        }
        return handleApiRequest(url);
      }),
    );
    renderRoutes('/characters/3?page=1');
    const details = screen.getByRole('complementary', { name: /character details/iu });
    expect(await within(details).findByRole('status')).toHaveTextContent(/loading details/iu);
    detail.release();
    expect(
      await within(details).findByRole('heading', { name: 'Rick Variant 3' }),
    ).toBeInTheDocument();
    expect(within(details).queryByRole('status')).not.toBeInTheDocument();
  });

  it('opens a shared details URL directly with the list behind it', async () => {
    renderRoutes('/characters/5?page=2');
    expect(await screen.findByRole('heading', { name: 'Character 5' })).toBeInTheDocument();
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
  });

  it.each(['9999', 'abc'])('shows "not found" for the unknown character %s', async (id) => {
    renderRoutes(`/characters/${id}?page=1`);
    const details = screen.getByRole('complementary', { name: /character details/iu });
    expect(await within(details).findByRole('alert')).toHaveTextContent('Character not found.');
    expect(within(details).getByRole('link', { name: 'Close' })).toBeInTheDocument();
  });
});
