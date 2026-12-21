import { Link, isRouteErrorResponse, useRouteError } from 'react-router';

function describe(error: unknown): string {
  if (isRouteErrorResponse(error)) {
    return `${error.status} ${error.statusText}`;
  }
  return error instanceof Error ? error.message : 'Unknown error';
}

export function ErrorPage() {
  const error = useRouteError();
  return (
    <section className="app" role="alert">
      <h1>Something went wrong</h1>
      <p>{describe(error)}</p>
      <Link to="/characters?page=1">Back to the catalog</Link>
    </section>
  );
}
