/** A promise that settles when `release()` is called: lets a test control when a response arrives. */
export function createDeferred() {
  const state = { resolve: (): void => {} };
  const promise = new Promise<void>((resolve) => {
    state.resolve = resolve;
  });
  return { promise, release: () => state.resolve() };
}
