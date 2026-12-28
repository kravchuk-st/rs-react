import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { ThemeToggle } from '../components/ThemeToggle';
import { ThemeProvider } from './ThemeProvider';

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('theme context', () => {
  it('switches between light and dark', async () => {
    const user = userEvent.setup();
    render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Switch to Dark Mode' }));
    expect(document.documentElement.dataset.theme).toBe('dark');

    await user.click(screen.getByRole('button', { name: 'Switch to Light Mode' }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('throws when used outside ThemeProvider', () => {
    expect(() => render(<ThemeToggle />)).toThrow('useTheme must be used within ThemeProvider');
  });
});
