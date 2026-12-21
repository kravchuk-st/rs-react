import { useCallback } from 'react';
import { fetchCharacter, fetchCharacters } from '../api/characters';
import { useRequest } from './useRequest';

export function useCharactersPage(page: number, search: string) {
  const loader = useCallback(
    (signal: AbortSignal) => fetchCharacters(page, search, signal),
    [page, search],
  );
  return useRequest(loader);
}

export function useCharacter(id: string) {
  const loader = useCallback((signal: AbortSignal) => fetchCharacter(id, signal), [id]);
  return useRequest(loader);
}
