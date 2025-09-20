import { useState, useEffect } from 'react';
import type { Language } from '@/lib/i18n';

export function useLanguage() {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('medai-language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('medai-language', language);
  }, [language]);

  const changeLanguage = (newLanguage: Language) => {
    setLanguage(newLanguage);
  };

  return {
    language,
    changeLanguage
  };
}
