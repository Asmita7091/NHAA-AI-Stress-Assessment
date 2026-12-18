import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  SUPPORTED_LANGUAGES, 
  LanguageCode, 
  Language, 
  translate,
  TRANSLATIONS
} from '../i18n';

export { SUPPORTED_LANGUAGES };
export type { LanguageCode, Language };

interface LanguageContextType {
  language: LanguageCode;
  setLanguage: (lang: LanguageCode) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<LanguageCode>(() => {
    const saved = (localStorage.getItem('nhaa-language') || localStorage.getItem('nhaa_language')) as LanguageCode;
    return saved && TRANSLATIONS[saved] ? saved : 'en';
  });

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('nhaa-language', language);
    localStorage.setItem('nhaa_language', language);
  }, [language]);

  const changeLanguage = (lang: LanguageCode) => {
    if (TRANSLATIONS[lang]) {
      setLanguage(lang);
      localStorage.setItem('nhaa-language', lang);
      localStorage.setItem('nhaa_language', lang);
      document.documentElement.lang = lang;
    }
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    return translate(language, key, params);
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage: changeLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
};
