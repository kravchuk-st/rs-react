import { useEffect, useState } from 'react';

type Validator<T> = (value: unknown) => value is T;

function readStoredValue<T>(key: string, initialValue: T, isValid?: Validator<T>): T {
  try {
    const rawValue = window.localStorage.getItem(key);

    if (rawValue === null) {
      return initialValue;
    }

    const parsedValue: unknown = JSON.parse(rawValue);

    if (isValid) {
      return isValid(parsedValue) ? parsedValue : initialValue;
    }

    return parsedValue as T;
  } catch {
    // Corrupted JSON or storage is unavailable (e.g. private mode): fall back to the initial value.
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T, isValid?: Validator<T>) {
  const [value, setValue] = useState<T>(() => readStoredValue(key, initialValue, isValid));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage is full or unavailable: the app keeps working, the value just isn't persisted.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
