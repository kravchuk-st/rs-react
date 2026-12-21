import { render, screen } from '@testing-library/react';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { App } from './App';
import { ErrorPage } from './pages/ErrorPage';

function Boom(): never {
  throw new Error('Kaboom');
}

describe('App', () => {
  it('boots the browser router from the current location', async () => {
    window.history.pushState({}, '', '/about');
    render(<App />);
    expect(await screen.findByRole('heading', { name: 'About' })).toBeInTheDocument();
  });

  it('renders the error page when a route throws', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const router = createMemoryRouter([
      { path: '/', element: <Boom />, errorElement: <ErrorPage /> },
    ]);
    render(<RouterProvider router={router} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Kaboom');
  });
});
