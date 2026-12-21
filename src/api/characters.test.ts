import { makeRawCharacter, mockApi } from '../test/mockApi';
import {
  createNotFoundError,
  fetchCharacter,
  fetchCharacters,
  isNotFoundError,
  parseCharacter,
} from './characters';

const signal = new AbortController().signal;

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('parseCharacter', () => {
  it('maps a valid payload', () => {
    expect(parseCharacter(makeRawCharacter(5, 'Birdperson'))).toEqual({
      id: 5,
      name: 'Birdperson',
      status: 'Alive',
      species: 'Human',
      gender: 'Male',
      image: 'https://example.test/avatar/5.jpeg',
      origin: 'Earth',
      location: 'Citadel',
      episodeCount: 3,
    });
  });

  it.each([
    null,
    'text',
    42,
    {},
    { ...makeRawCharacter(1), id: '1' },
    { ...makeRawCharacter(1), origin: 'Earth' },
  ])('rejects invalid payload %#', (payload) => {
    expect(() => parseCharacter(payload)).toThrow(TypeError);
  });
});

describe('not found errors', () => {
  it('are recognised by name only', () => {
    expect(isNotFoundError(createNotFoundError())).toBe(true);
    expect(isNotFoundError(new Error('boom'))).toBe(false);
    expect(isNotFoundError('boom')).toBe(false);
  });
});

describe('fetchCharacters', () => {
  it('requests the page and the name filter', async () => {
    const fetchMock = mockApi();
    const result = await fetchCharacters(1, 'rick', signal);
    const requested = fetchMock.mock.calls[0]?.[0];
    expect(String(requested)).toBe('https://rickandmortyapi.com/api/character?page=1&name=rick');
    expect(result.characters.map((item) => item.name)).toEqual([
      'Rick Variant 1',
      'Rick Variant 2',
      'Rick Variant 3',
    ]);
    expect(result).toMatchObject({ pages: 1, total: 3 });
  });

  it('omits the name filter when the search is empty', async () => {
    const fetchMock = mockApi();
    await fetchCharacters(2, '', signal);
    expect(String(fetchMock.mock.calls[0]?.[0])).toBe(
      'https://rickandmortyapi.com/api/character?page=2',
    );
  });

  it('treats 404 as an empty result', async () => {
    mockApi();
    await expect(fetchCharacters(1, 'nobody', signal)).resolves.toEqual({
      characters: [],
      pages: 0,
      total: 0,
    });
  });

  it('throws on other HTTP errors', async () => {
    mockApi(() => json({}, 500));
    await expect(fetchCharacters(1, '', signal)).rejects.toThrow('Request failed with status 500');
  });

  it.each([{}, { results: [], info: 'x' }, { results: [], info: { pages: 'a', count: 1 } }])(
    'throws on a malformed body %#',
    async (body) => {
      mockApi(() => json(body));
      await expect(fetchCharacters(1, '', signal)).rejects.toThrow(TypeError);
    },
  );
});

describe('fetchCharacter', () => {
  it('loads one character', async () => {
    mockApi();
    await expect(fetchCharacter('7', signal)).resolves.toMatchObject({
      id: 7,
      name: 'Character 7',
    });
  });

  it('rejects ids that are not positive integers without calling the API', async () => {
    const fetchMock = mockApi();
    await expect(fetchCharacter('abc', signal)).rejects.toSatisfy(isNotFoundError);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('maps 404 to a not found error', async () => {
    mockApi();
    await expect(fetchCharacter('9999', signal)).rejects.toSatisfy(isNotFoundError);
  });

  it('throws on other HTTP errors', async () => {
    mockApi(() => json({}, 503));
    await expect(fetchCharacter('1', signal)).rejects.toThrow('Request failed with status 503');
  });
});
