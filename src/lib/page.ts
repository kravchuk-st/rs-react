const PAGE_PATTERN = /^[1-9]\d*$/u;

/** Returns a positive integer page number, or null when the raw URL value is missing or invalid. */
export function parsePage(raw: string | null): number | null {
  if (raw === null || !PAGE_PATTERN.test(raw)) {
    return null;
  }
  return Number(raw);
}

/** Builds the query string that represents the list state: always includes `page`. */
export function buildSearch(page: number, search: string): string {
  const params = new URLSearchParams({ page: String(page) });
  const trimmed = search.trim();
  if (trimmed !== '') {
    params.set('search', trimmed);
  }
  return `?${params.toString()}`;
}
