import { createBrowserRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { routes } from './routes';
import './index.css';

let browserRouter: ReturnType<typeof createBrowserRouter> | undefined;

// Created lazily and once, so StrictMode's double render never creates two history listeners.
function getRouter() {
  browserRouter ??= createBrowserRouter(routes);
  return browserRouter;
}

export function App() {
  return <RouterProvider router={getRouter()} />;
}
