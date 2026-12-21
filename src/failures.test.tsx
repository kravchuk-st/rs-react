import { screen, within } from '@testing-library/react';
import { handleApiRequest, mockApi } from './test/mockApi';
import { renderRoutes } from './test/renderRoutes';

function failWith(status: number) {
  return () => new Response(JSON.stringify({ error: 'nope' }), { status });
}

describe('API failures', () => {
  it('reports a list loading error', async () => {
    mockApi(failWith(500));
    renderRoutes('/characters?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load characters: Request failed with status 500',
    );
  });

  it('reports a details loading error', async () => {
    mockApi((url) =>
      url.pathname.endsWith('/character/4') ? failWith(500)() : handleApiRequest(url),
    );
    renderRoutes('/characters/4?page=1');
    const details = screen.getByRole('complementary', { name: /character details/iu });
    expect(await within(details).findByRole('alert')).toHaveTextContent(
      'Could not load the character: Request failed with status 500',
    );
  });

  it('reports a network failure', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
    );
    renderRoutes('/characters?page=1');
    expect(await screen.findByRole('alert')).toHaveTextContent('Failed to fetch');
  });
});
