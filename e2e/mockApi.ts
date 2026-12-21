import type { Page } from '@playwright/test';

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

// A 1x1 transparent PNG, so images never hit the network.
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

function buildCharacters(): RawCharacter[] {
  return Array.from({ length: TOTAL }, (_, index) => {
    const id = index + 1;
    return {
      id,
      name: id <= 3 ? `Rick Variant ${id}` : `Character ${id}`,
      status: 'Alive',
      species: 'Human',
      gender: 'Male',
      origin: { name: 'Earth', url: '' },
      location: { name: 'Citadel', url: '' },
      image: PIXEL,
      episode: ['e1', 'e2'],
    };
  });
}

/** Serves a deterministic copy of the Rick & Morty API so E2E runs are fast, offline and stable. */
export async function mockCharacterApi(page: Page): Promise<void> {
  const characters = buildCharacters();
  await page.route(/rickandmortyapi\.com\/api\/character/u, async (route) => {
    const url = new URL(route.request().url());
    const detail = /\/character\/(\d+)$/u.exec(url.pathname);
    if (detail) {
      const found = characters.find((item) => String(item.id) === detail[1]);
      await route.fulfill({
        status: found ? 200 : 404,
        contentType: 'application/json',
        json: found ?? { error: 'Character not found' },
      });
      return;
    }
    const name = (url.searchParams.get('name') ?? '').toLowerCase();
    const requested = Number(url.searchParams.get('page') ?? '1');
    const matches = characters.filter((item) => item.name.toLowerCase().includes(name));
    const pages = Math.ceil(matches.length / PAGE_SIZE);
    if (matches.length === 0 || requested > pages) {
      await route.fulfill({ status: 404, json: { error: 'There is nothing here' } });
      return;
    }
    await route.fulfill({
      json: {
        info: { count: matches.length, pages, next: null, prev: null },
        results: matches.slice((requested - 1) * PAGE_SIZE, requested * PAGE_SIZE),
      },
    });
  });
}
