import { Link } from 'react-router';
import { buildSearch } from '../lib/page';

interface PaginationProps {
  page: number;
  pages: number;
  search: string;
}

interface PageLinkProps {
  target: number;
  enabled: boolean;
  search: string;
  label: string;
}

function PageLink({ target, enabled, search, label }: PageLinkProps) {
  if (!enabled) {
    return (
      <span className="pagination__link pagination__link--disabled" aria-disabled="true">
        {label}
      </span>
    );
  }
  return (
    <Link
      className="pagination__link"
      to={{ pathname: '/characters', search: buildSearch(target, search) }}
    >
      {label}
    </Link>
  );
}

export function Pagination({ page, pages, search }: PaginationProps) {
  return (
    <nav className="pagination" aria-label="Pagination">
      <PageLink target={page - 1} enabled={page > 1} search={search} label="Previous" />
      <span aria-live="polite">
        Page {page} of {pages}
      </span>
      <PageLink target={page + 1} enabled={page < pages} search={search} label="Next" />
    </nav>
  );
}
