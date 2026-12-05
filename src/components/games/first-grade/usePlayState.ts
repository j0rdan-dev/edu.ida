import { useEffect, useState, type Dispatch, type SetStateAction } from 'react';

export function usePlayState<T>(key: string, initial: T, validate: (value: unknown) => value is T): [T, Dispatch<SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(`edu-ida-play:${key}`) || 'null');
      return validate(saved) ? saved : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(`edu-ida-play:${key}`, JSON.stringify(state)); } catch { /* Play also works without storage. */ }
  }, [key, state]);
  return [state, setState];
}
