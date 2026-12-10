import { useCallback, useEffect, useState } from "react";

const STORAGE_KEY = "edu.ida.quiz-sound-enabled";

export function useQuizSound() {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) !== "false";
    } catch {
      return true;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, String(soundEnabled));
    } catch {
      // The preference still applies to this session when storage is unavailable.
    }
  }, [soundEnabled]);

  const toggleSound = useCallback(() => setSoundEnabled((enabled) => !enabled), []);

  return { soundEnabled, toggleSound };
}
