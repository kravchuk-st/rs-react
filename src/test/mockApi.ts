const PAGE_SIZE = 20;
const TOTAL = 45;

interface RawCharacter {
  id: number;
  name: string;
  status: string;
  species: string;
  gender: string;
  origin: { name: string; url: string };
  location: { name: string; url: string };
  image: string;
  episode: string[];
}

export function makeRawCharacter(id: number, name = `Character ${id}`): RawCharacter {
  return {
    id,
    name,
    status: 'Alive',
    species: 'Human',
    gender: 'Male',
    origin: { name: 'Earth', url: '' },
    location: { name: 'Citadel', url: '' },
    image: `https://example.test/avatar/${id}.jpeg`,
    episode: ['e1', 'e2', 'e3'],
  };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

/** 45 characters; "Character 7" etc. Names containing "rick" exist only on page 1 (ids 1-3). */
function allCharacters(): RawCharacter[] {
  return Array.from({ length: TOTAL }, (_, index) => {
    const id = index + 1;
    return makeRawCharacter(id, id <= 3 ? `Rick Variant ${id}` : `Character ${id}`);
  });
}

export function handleApiRequest(url: URL): Response {
  const detail = /\/character\/(\w+)$/u.exec(url.pathname);
  const characters = allCharacters();
  if (detail) {
    const found = characters.find((character) => String(character.id) === detail[1]);
    return found ? jsonResponse(found) : jsonResponse({ error: 'Character not found' }, 404);
  }

  const name = (url.searchParams.get('name') ?? '').toLowerCase();
  const page = Number(url.searchParams.get('page') ?? '1');
  const matches = characters.filter((character) => character.name.toLowerCase().includes(name));
  const pages = Math.ceil(matches.length / PAGE_SIZE);
  if (matches.length === 0 || page > pages) {
    return jsonResponse({ error: 'There is nothing here' }, 404);
  }
  const results = matches.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  return jsonResponse({
    info: { count: matches.length, pages, next: null, prev: null },
    results,
  });
}

/** Replaces global fetch with an in-memory implementation of the Rick & Morty API. */
export function mockApi(handler: (url: URL) => Response = handleApiRequest) {
  const fetchMock = vi.fn((input: URL | string) => {
    const url = input instanceof URL ? input : new URL(input);
    return Promise.resolve(handler(url));
  });
  vi.stubGlobal('fetch', fetchMock);
  return fetchMock;
}
