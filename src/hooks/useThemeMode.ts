import { useEffect, useState } from 'react';
import type { ThemeMode } from '../types/programme';

const STORAGE_KEY = 'fourseasons.themeMode';

export function useThemeMode(): {
  mode: ThemeMode;
  toggleMode: () => void;
  setMode: (next: ThemeMode) => void;
} {
  const [mode, setMode] = useState<ThemeMode>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved === 'theater' || saved === 'editorial') return saved;
    } catch {
      // Ignore storage access failures
    }
    return 'theater';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-theme', mode);
    // Always keep browser/WeChat native color-scheme pinned to "only light"
    // so iOS Safari / WeChat Dark Mode NEVER force-inverts our explicit light or dark palette.
    root.style.colorScheme = 'only light';

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', mode === 'theater' ? '#050712' : '#EDF0F8');
    }

    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      // Ignore storage errors
    }
  }, [mode]);

  const toggleMode = () => {
    setMode((prev) => (prev === 'theater' ? 'editorial' : 'theater'));
  };

  return { mode, toggleMode, setMode };
}
