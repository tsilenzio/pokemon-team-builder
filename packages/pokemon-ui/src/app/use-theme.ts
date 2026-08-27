import { useEffect, useState } from 'react';

export type Theme = 'system' | 'light' | 'dark';

export const THEME_KEY = 'theme';

// Storage throws rather than returning null under some privacy settings, and a
// throw at module scope would take the whole app down for a preference.
const read = (): Theme => {
  try {
    return (localStorage.getItem(THEME_KEY) as Theme | null) ?? 'system';
  } catch {
    return 'system';
  }
};

/**
 * The OS decides unless a choice is stored. "system" stores nothing, so an
 * absent key means no `data-theme` stamp and the CSS falls through to
 * `color-scheme: light dark`.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(read);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'system') root.removeAttribute('data-theme');
    else root.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    // storage fires in the other tabs only, which is exactly the sync wanted
    const sync = (event: StorageEvent) => {
      if (event.key === THEME_KEY || event.key === null) setTheme(read());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const choose = (next: Theme) => {
    try {
      if (next === 'system') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, next);
    } catch {
      // a rejected write still applies for this tab, it just will not persist
    }
    setTheme(next);
  };

  return [theme, choose] as const;
}
