const API_URL = 'https://rickandmortyapi.com/api/character';
const ID_PATTERN = /^[1-9]\d*$/u;

export interface Character {
  id: number;
  name: string;
  status: string;
  species: string;
  gender: string;
  image: string;
  origin: string;
  location: string;
  episodeCount: number;
}

export interface CharactersPage {
  characters: Character[];
  pages: number;
  total: number;
}

type UnknownRecord = Record<string, unknown>;

export function createNotFoundError(): Error {
  const error = new Error('Not found');
  error.name = 'NotFoundError';
  return error;
}

export function isNotFoundError(error: unknown): boolean {
  return error instanceof Error && error.name === 'NotFoundError';
}

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null;
}

function readString(record: UnknownRecord, key: string): string | null {
  const value = record[key];
  return typeof value === 'string' ? value : null;
}

function readNestedName(record: UnknownRecord, key: string): string | null {
  const value = record[key];
  return isRecord(value) ? readString(value, 'name') : null;
}

/** Validates an unknown API payload and maps it to the app's Character type (no type assertions). */
export function parseCharacter(value: unknown): Character {
  if (!isRecord(value)) {
    throw new TypeError('Invalid character payload');
  }
  const { id, episode } = value;
  const name = readString(value, 'name');
  const status = readString(value, 'status');
  const species = readString(value, 'species');
  const gender = readString(value, 'gender');
  const image = readString(value, 'image');
  const origin = readNestedName(value, 'origin');
  const location = readNestedName(value, 'location');
  if (
    typeof id !== 'number' ||
    !Array.isArray(episode) ||
    name === null ||
    status === null ||
    species === null ||
    gender === null ||
    image === null ||
    origin === null ||
    location === null
  ) {
    throw new TypeError('Invalid character payload');
  }
  return {
    id,
    name,
    status,
    species,
    gender,
    image,
    origin,
    location,
    episodeCount: episode.length,
  };
}

async function readJson(response: Response): Promise<unknown> {
  const body: unknown = await response.json();
  return body;
}

export async function fetchCharacters(
  page: number,
  search: string,
  signal: AbortSignal,
): Promise<CharactersPage> {
  const url = new URL(API_URL);
  url.searchParams.set('page', String(page));
  if (search !== '') {
    url.searchParams.set('name', search);
  }
  const response = await fetch(url, { signal });
  // The API answers 404 for "no matches" and for pages past the end: treat both as an empty result.
  if (response.status === 404) {
    return { characters: [], pages: 0, total: 0 };
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  const body = await readJson(response);
  if (!isRecord(body) || !Array.isArray(body.results) || !isRecord(body.info)) {
    throw new TypeError('Invalid characters response');
  }
  const { pages, count } = body.info;
  if (typeof pages !== 'number' || typeof count !== 'number') {
    throw new TypeError('Invalid characters response');
  }
  const results: unknown[] = body.results;
  return { characters: results.map((item) => parseCharacter(item)), pages, total: count };
}

export async function fetchCharacter(id: string, signal: AbortSignal): Promise<Character> {
  if (!ID_PATTERN.test(id)) {
    throw createNotFoundError();
  }
  const response = await fetch(`${API_URL}/${id}`, { signal });
  if (response.status === 404) {
    throw createNotFoundError();
  }
  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }
  return parseCharacter(await readJson(response));
}
