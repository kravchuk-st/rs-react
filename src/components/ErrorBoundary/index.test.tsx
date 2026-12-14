import { fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ErrorTrigger } from '../ErrorTrigger';
import { ErrorBoundary } from './index';

let shouldThrow = true;

function MaybeBroken() {
  if (shouldThrow) {
    throw new Error('Render failed');
  }

  return <p>All good</p>;
}

beforeEach(() => {
  shouldThrow = true;
  // React logs caught render errors too; keep the test output clean.
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary', () => {
  it('renders its children when nothing throws', () => {
    shouldThrow = false;

    render(
      <ErrorBoundary>
        <MaybeBroken />
      </ErrorBoundary>,
    );

    expect(screen.getByText('All good')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('renders the fallback UI when a child throws', () => {
    render(
      <ErrorBoundary>
        <MaybeBroken />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
    expect(screen.queryByText('All good')).not.toBeInTheDocument();
  });

  it('logs the caught error', () => {
    render(
      <ErrorBoundary>
        <MaybeBroken />
      </ErrorBoundary>,
    );

    expect(console.error).toHaveBeenCalledWith(
      'ErrorBoundary caught an error:',
      expect.objectContaining({ message: 'Render failed' }),
      expect.any(String),
    );
  });
});

describe('ErrorBoundary - recovery', () => {
  it('recovers when the user clicks "Try again" and the problem is gone', () => {
    render(
      <ErrorBoundary>
        <MaybeBroken />
      </ErrorBoundary>,
    );

    shouldThrow = false;
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('All good')).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the fallback again if the problem is still there after retry', () => {
    render(
      <ErrorBoundary>
        <MaybeBroken />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
  });
});

describe('ErrorTrigger', () => {
  it('renders a button and does not throw until it is clicked', () => {
    render(
      <ErrorBoundary>
        <ErrorTrigger />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('makes the boundary show its fallback when clicked', () => {
    render(
      <ErrorBoundary>
        <ErrorTrigger />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Trigger test error' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong');
  });

  it('is usable again after the boundary is reset', () => {
    render(
      <ErrorBoundary>
        <ErrorTrigger />
      </ErrorBoundary>,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Trigger test error' }));
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByRole('button', { name: 'Trigger test error' })).toBeInTheDocument();
  });
});
