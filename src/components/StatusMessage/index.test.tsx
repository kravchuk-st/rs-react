import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StatusMessage } from './index';

const baseProps = { loadingText: 'Loading...', error: 'Something failed' };

describe('StatusMessage', () => {
  it('shows the loading text while loading', () => {
    render(<StatusMessage {...baseProps} status="loading" />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
  });

  it('shows the error as an alert', () => {
    render(<StatusMessage {...baseProps} status="error" />);

    expect(screen.getByRole('alert')).toHaveTextContent('Something failed');
  });

  it('shows the empty text after a successful but empty result', () => {
    render(<StatusMessage {...baseProps} status="success" emptyText="Nothing found" />);

    expect(screen.getByText('Nothing found')).toBeInTheDocument();
  });

  it.each(['idle', 'success'] as const)(
    'renders nothing for %s without an empty text',
    (status) => {
      const { container } = render(<StatusMessage {...baseProps} status={status} />);

      expect(container).toBeEmptyDOMElement();
    },
  );
});
