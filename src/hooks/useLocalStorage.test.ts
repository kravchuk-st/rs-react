import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useLocalStorage } from './useLocalStorage';

const KEY = 'test-key';

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('useLocalStorage - reading', () => {
  it('returns the initial value when nothing is stored', () => {
    const { result } = renderHook(() => useLocalStorage(KEY, ['a']));

    expect(result.current[0]).toEqual(['a']);
  });

  it('returns the stored value when present', () => {
    localStorage.setItem(KEY, JSON.stringify(['stored']));

    const { result } = renderHook(() => useLocalStorage(KEY, ['a']));

    expect(result.current[0]).toEqual(['stored']);
  });

  it('falls back to the initial value when the stored JSON is corrupted', () => {
    localStorage.setItem(KEY, '{not json');

    const { result } = renderHook(() => useLocalStorage(KEY, ['a']));

    expect(result.current[0]).toEqual(['a']);
  });

  it('falls back to the initial value when the validator rejects the stored data', () => {
    localStorage.setItem(KEY, JSON.stringify({ wrong: 'shape' }));

    const { result } = renderHook(() => useLocalStorage(KEY, ['a'], isStringArray));

    expect(result.current[0]).toEqual(['a']);
  });

  it('accepts stored data that passes the validator', () => {
    localStorage.setItem(KEY, JSON.stringify(['ok']));

    const { result } = renderHook(() => useLocalStorage(KEY, ['a'], isStringArray));

    expect(result.current[0]).toEqual(['ok']);
  });

  it('falls back to the initial value when storage cannot be read', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('Access denied');
    });

    const { result } = renderHook(() => useLocalStorage(KEY, ['a']));

    expect(result.current[0]).toEqual(['a']);
  });
});

describe('useLocalStorage - writing', () => {
  it('persists the initial value on mount', () => {
    renderHook(() => useLocalStorage(KEY, ['a']));

    expect(localStorage.getItem(KEY)).toBe(JSON.stringify(['a']));
  });

  it('persists updates', () => {
    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, []));

    act(() => {
      result.current[1](['b', 'c']);
    });

    expect(result.current[0]).toEqual(['b', 'c']);
    expect(localStorage.getItem(KEY)).toBe(JSON.stringify(['b', 'c']));
  });

  it('survives a remount', () => {
    const first = renderHook(() => useLocalStorage<string[]>(KEY, []));

    act(() => {
      first.result.current[1](['kept']);
    });
    first.unmount();

    const second = renderHook(() => useLocalStorage<string[]>(KEY, []));

    expect(second.result.current[0]).toEqual(['kept']);
  });

  it('keeps working when storage cannot be written', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('Quota exceeded');
    });

    const { result } = renderHook(() => useLocalStorage<string[]>(KEY, []));

    act(() => {
      result.current[1](['still works']);
    });

    expect(result.current[0]).toEqual(['still works']);
  });
});
