// Adds custom jest-dom matchers (toBeInTheDocument, toHaveTextContent, ...) to Vitest's expect.
import '@testing-library/jest-dom/vitest';

// Every test starts with the real globals: undo fetch stubs and spies after each test.
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
