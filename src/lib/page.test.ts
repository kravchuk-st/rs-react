import { buildSearch, parsePage } from './page';

describe('parsePage', () => {
  it.each([
    ['1', 1],
    ['2', 2],
    ['42', 42],
  ])('accepts %s', (raw, expected) => {
    expect(parsePage(raw)).toBe(expected);
  });

  it.each([null, '', 'abc', '0', '-3', '1.5', '01', '2x'])('rejects %s', (raw) => {
    expect(parsePage(raw)).toBeNull();
  });
});

describe('buildSearch', () => {
  it('always includes the page', () => {
    expect(buildSearch(1, '')).toBe('?page=1');
  });

  it('adds a trimmed, encoded search term', () => {
    expect(buildSearch(3, '  rick & morty ')).toBe('?page=3&search=rick+%26+morty');
  });

  it('omits a blank search term', () => {
    expect(buildSearch(2, '   ')).toBe('?page=2');
  });
});
