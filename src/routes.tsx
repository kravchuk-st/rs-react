import { Navigate, type RouteObject } from 'react-router';
import { CharacterDetails } from './components/CharacterDetails';
import { CharactersPage } from './components/CharactersPage';
import { Layout } from './components/Layout';
import { About } from './pages/About';
import { ErrorPage } from './pages/ErrorPage';
import { NotFound } from './pages/NotFound';

/**
 * URL schema:
 *   /characters?page=2&search=rick      list (page is always present)
 *   /characters/:id?page=2&search=rick  list + details rendered through <Outlet />
 */
export const routes: RouteObject[] = [
  {
    path: '/',
    element: <Layout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Navigate to="/characters?page=1" replace /> },
      {
        path: 'characters',
        element: <CharactersPage />,
        children: [{ path: ':id', element: <CharacterDetails /> }],
      },
      { path: 'about', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
];
