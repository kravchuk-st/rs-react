import type { Status } from '../../types';

interface StatusMessageProps {
  status: Status;
  loadingText: string;
  error: string;
  // Shown when the request succeeded but returned nothing.
  emptyText?: string;
}

export function StatusMessage({ status, loadingText, error, emptyText }: StatusMessageProps) {
  if (status === 'loading') return <p>{loadingText}</p>;
  if (status === 'error') return <p role="alert">{error}</p>;
  if (status === 'success' && emptyText) return <p>{emptyText}</p>;

  return null;
}
