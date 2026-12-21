import type { ReactNode } from 'react';
import { Link, useLocation, useParams } from 'react-router';
import { isNotFoundError, type Character } from '../api/characters';
import { useCharacter } from '../hooks/characters';

export function CharacterDetails() {
  const { id = '' } = useParams();
  const { search } = useLocation();
  const state = useCharacter(id);

  // Closing keeps the current page and search query in the URL.
  const closeLink = (
    <Link className="details__close" to={{ pathname: '/characters', search }}>
      Close
    </Link>
  );

  if (state.status === 'loading') {
    return <output>Loading details…</output>;
  }

  if (state.status === 'error') {
    return (
      <div>
        <p role="alert">
          {isNotFoundError(state.error)
            ? 'Character not found.'
            : `Could not load the character: ${state.error.message}`}
        </p>
        {closeLink}
      </div>
    );
  }

  return <DetailsCard character={state.data} closeLink={closeLink} />;
}

function DetailsCard({ character, closeLink }: { character: Character; closeLink: ReactNode }) {
  return (
    <article className="details" aria-label={`${character.name} details`}>
      <div className="details__header">
        <h2>{character.name}</h2>
        {closeLink}
      </div>
      <img className="details__image" src={character.image} alt={character.name} />
      <dl className="details__list">
        <dt>Status</dt>
        <dd>{character.status}</dd>
        <dt>Species</dt>
        <dd>{character.species}</dd>
        <dt>Gender</dt>
        <dd>{character.gender}</dd>
        <dt>Origin</dt>
        <dd>{character.origin}</dd>
        <dt>Location</dt>
        <dd>{character.location}</dd>
        <dt>Episodes</dt>
        <dd>{character.episodeCount}</dd>
      </dl>
    </article>
  );
}
