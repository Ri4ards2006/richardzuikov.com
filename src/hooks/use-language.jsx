import { useEffect, useState, useCallback } from 'react';
import { translations } from '../lib/translations';

const readSavedLanguage = () => {
  try {
    const saved = localStorage.getItem('language');
    return saved === 'de' || saved === 'en' ? saved : 'de';
  } catch {
    return 'de';
  }
};

const writeSavedLanguage = (lang) => {
  try {
    localStorage.setItem('language', lang);
  } catch {
    // Ignore storage failures in restricted browsing contexts.
  }
};

export function useLanguage() {
  const [language, setLanguage] = useState(() => (typeof window !== 'undefined' ? readSavedLanguage() : 'de'));

  useEffect(() => {
    writeSavedLanguage(language);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
  }, [language]);

  // Synchronize state across different hook instances and browser storage
  useEffect(() => {
    const handleLanguageChange = () => {
      setLanguage(readSavedLanguage());
    };
    window.addEventListener('storage', handleLanguageChange);
    window.addEventListener('language-change', handleLanguageChange);
    
    return () => {
      window.removeEventListener('storage', handleLanguageChange);
      window.removeEventListener('language-change', handleLanguageChange);
    };
  }, []);

  const toggleLanguage = useCallback(() => {
    const nextLanguage = language === 'de' ? 'en' : 'de';
    setLanguage(nextLanguage);
    writeSavedLanguage(nextLanguage);
    window.dispatchEvent(new Event('language-change'));
  }, [language]);

  const t = translations[language] || translations.de;

  // Supports both [language, toggleLanguage, t] and { language, toggleLanguage, t }
  const result = [language, toggleLanguage, t];
  result.language = language;
  result.toggleLanguage = toggleLanguage;
  result.t = t;

  return result;
}
