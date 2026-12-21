import { useEffect, useState } from 'react';

export type Loader<T> = (signal: AbortSignal) => Promise<T>;

export type RequestState<T> =
  | { status: 'loading' }
  | { status: 'success'; data: T }
  | { status: 'error'; error: Error };

type SettledState<T> = Exclude<RequestState<T>, { status: 'loading' }>;

interface Settled<T> {
  loader: Loader<T>;
  state: SettledState<T>;
}

function toError(reason: unknown): Error {
  return reason instanceof Error ? reason : new Error(String(reason));
}

/**
 * Runs `loader` whenever its identity changes. The result is tied to the loader that produced it,
 * so a stale response can never be shown for a newer URL: outdated requests are aborted on cleanup
 * and any state belonging to a previous loader is reported as "loading".
 */
export function useRequest<T>(loader: Loader<T>): RequestState<T> {
  const [settled, setSettled] = useState<Settled<T> | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    loader(controller.signal).then(
      (data) => {
        if (!controller.signal.aborted) {
          setSettled({ loader, state: { status: 'success', data } });
        }
      },
      (reason: unknown) => {
        if (!controller.signal.aborted) {
          setSettled({ loader, state: { status: 'error', error: toError(reason) } });
        }
      },
    );
    return () => controller.abort();
  }, [loader]);

  if (settled === null || settled.loader !== loader) {
    return { status: 'loading' };
  }
  return settled.state;
}
