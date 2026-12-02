import { useEffect, useState } from 'react';
import type { Theme } from './types';

const THEME_KEY = 'study-theme';

function getInitialTheme(): Theme {
  try {
    const saved = localStorage.getItem(THEME_KEY);

    if (saved === 'light' || saved === 'dark') {
      return saved;
    }
  } catch {
    // Storage is optional.
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Page theme: the saved choice, else the system preference. Applies the
 * `.dark` class and `color-scheme` to `<html>` and saves every change.
 * Shared by the student app and the studio so both use one storage key.
 */
export function useTheme(): [Theme, (theme: Theme) => void] {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.style.colorScheme = theme;

    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Storage is optional.
    }
  }, [theme]);

  return [theme, setTheme];
}
