import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createDeferred } from './test/deferred';
import { handleApiRequest, mockApi } from './test/mockApi';
import { renderRoutes } from './test/renderRoutes';

describe('list and URL-synced pagination', () => {
  beforeEach(() => {
    mockApi();
  });

  it('shows a loading indicator, then the list and pagination', async () => {
    renderRoutes('/characters?page=1');
    expect(screen.getByRole('status')).toHaveTextContent(/loading characters/iu);
    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(20);
  });

  it('keeps the visible page in sync with the URL when paginating', async () => {
    const user = userEvent.setup();
    const router = renderRoutes('/characters?page=1');
    await screen.findByText('Page 1 of 3');
    expect(screen.queryByRole('link', { name: 'Previous' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Next' }));
    expect(router.state.location.search).toBe('?page=2');
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Character 21/u })).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Next' }));
    expect(await screen.findByText('Page 3 of 3')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Next' })).not.toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Previous' }));
    expect(router.state.location.search).toBe('?page=2');
  });

  it('opens the requested page directly from the URL', async () => {
    renderRoutes('/characters?page=3');
    expect(await screen.findByText('Page 3 of 3')).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
  });

  it.each(['/characters', '/characters?page=abc', '/characters?page=0', '/characters?page=-3'])(
    'normalizes %s to page 1 by replacing the history entry',
    async (entry) => {
      const router = renderRoutes(entry);
      expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
      expect(router.state.location.search).toBe('?page=1');
      expect(router.state.historyAction).toBe('REPLACE');
    },
  );

  it('shows an empty state for a page past the end and offers a way back', async () => {
    const user = userEvent.setup();
    const router = renderRoutes('/characters?page=999');
    expect(await screen.findByText('No characters found.')).toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /first page/iu }));
    expect(router.state.location.search).toBe('?page=1');
    expect(await screen.findByText('Page 1 of 3')).toBeInTheDocument();
  });

  it('ignores a stale response that arrives after navigating to another page', async () => {
    const pageOne = createDeferred();
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: URL | string) => {
        const url = input instanceof URL ? input : new URL(input);
        if (url.searchParams.get('page') === '1') {
          await pageOne.promise;
        }
        return handleApiRequest(url);
      }),
    );
    const router = renderRoutes('/characters?page=1');
    await router.navigate('/characters?page=2');
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();

    await act(async () => {
      pageOne.release();
      await pageOne.promise;
    });
    expect(screen.queryByRole('link', { name: /Rick Variant 1/u })).not.toBeInTheDocument();
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
  });
});
