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
    // Explicitly opt out of iOS Safari / WeChat automatic dark-mode inversion in editorial mode
    root.style.colorScheme = mode === 'theater' ? 'dark' : 'only light';

    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', mode === 'theater' ? '#050712' : '#EDF0F8');
    }

    let metaScheme = document.querySelector('meta[name="color-scheme"]');
    if (!metaScheme) {
      metaScheme = document.createElement('meta');
      metaScheme.setAttribute('name', 'color-scheme');
      document.head.appendChild(metaScheme);
    }
    metaScheme.setAttribute('content', mode === 'theater' ? 'dark' : 'light only');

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
