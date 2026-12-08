import { useEffect, useLayoutEffect, useState } from 'react';

const readSavedTheme = () => {
  try {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || saved === 'light' ? saved : 'dark';
  } catch {
    return 'dark';
  }
};

const writeSavedTheme = (nextTheme) => {
  try {
    localStorage.setItem('theme', nextTheme);
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
};

export function useTheme() {
  const [theme, setTheme] = useState(() => (typeof window !== 'undefined' ? readSavedTheme() : 'dark'));

  useLayoutEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      writeSavedTheme('dark');
    } else {
      root.classList.remove('dark');
      writeSavedTheme('light');
    }
  }, [theme]);

  // Synchronize state across different instances of the hook
  useEffect(() => {
    const handleThemeChange = () => {
      setTheme(readSavedTheme());
    };
    window.addEventListener('storage', handleThemeChange);
    window.addEventListener('theme-change', handleThemeChange);
    
    return () => {
      window.removeEventListener('storage', handleThemeChange);
      window.removeEventListener('theme-change', handleThemeChange);
    };
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setTheme(nextTheme);
    writeSavedTheme(nextTheme);
    window.dispatchEvent(new Event('theme-change'));
  };

  return [theme, toggleTheme];
}
