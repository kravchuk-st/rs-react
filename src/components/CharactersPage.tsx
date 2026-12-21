import { Link, Navigate, NavLink, Outlet, useSearchParams } from 'react-router';
import type { Character } from '../api/characters';
import { useCharactersPage } from '../hooks/characters';
import { buildSearch, parsePage } from '../lib/page';
import { Pagination } from './Pagination';
import { SearchForm } from './SearchForm';

interface ListViewProps {
  page: number;
  search: string;
}

function itemClassName({ isActive }: { isActive: boolean }): string {
  return isActive ? 'character-list__link character-list__link--active' : 'character-list__link';
}

function CharacterItem({ character, page, search }: ListViewProps & { character: Character }) {
  return (
    <li>
      <NavLink
        className={itemClassName}
        to={{ pathname: `/characters/${character.id}`, search: buildSearch(page, search) }}
      >
        <img src={character.image} alt="" width={48} height={48} loading="lazy" />
        <span>
          <strong>{character.name}</strong>
          <small>
            {character.species} · {character.status}
          </small>
        </span>
      </NavLink>
    </li>
  );
}

function CharacterList({ page, search }: ListViewProps) {
  const state = useCharactersPage(page, search);

  if (state.status === 'loading') {
    return <output>Loading characters…</output>;
  }
  if (state.status === 'error') {
    return <p role="alert">Could not load characters: {state.error.message}</p>;
  }

  const { characters, pages } = state.data;
  if (characters.length === 0) {
    return (
      <div>
        <p>No characters found.</p>
        {page > 1 && (
          <Link to={{ pathname: '/characters', search: buildSearch(1, search) }}>
            Go to the first page
          </Link>
        )}
      </div>
    );
  }

  return (
    <>
      <ul className="character-list">
        {characters.map((character) => (
          <CharacterItem key={character.id} character={character} page={page} search={search} />
        ))}
      </ul>
      <Pagination page={page} pages={pages} search={search} />
    </>
  );
}

export function CharactersPage() {
  const [params] = useSearchParams();
  const page = parsePage(params.get('page'));
  const search = params.get('search') ?? '';

  if (page === null) {
    // Missing or invalid ?page= is normalized to page 1 without adding a history entry.
    return <Navigate to={{ search: buildSearch(1, search) }} replace />;
  }

  return (
    <div className="catalog">
      <section className="catalog__list" aria-label="Characters">
        <SearchForm key={search} initialValue={search} />
        <CharacterList page={page} search={search} />
      </section>
      <aside className="catalog__details" aria-label="Character details">
        <Outlet />
      </aside>
    </div>
  );
}
