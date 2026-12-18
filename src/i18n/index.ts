import { en } from './locales/en';
import { hi } from './locales/hi';
import { bn } from './locales/bn';
import { ta } from './locales/ta';
import { te } from './locales/te';
import { mr } from './locales/mr';
import { gu } from './locales/gu';
import { kn } from './locales/kn';
import { ml } from './locales/ml';
import { pa } from './locales/pa';
import { or } from './locales/or';

export type LanguageCode = 'en' | 'hi' | 'bn' | 'ta' | 'te' | 'mr' | 'gu' | 'kn' | 'ml' | 'pa' | 'or';

export interface Language {
  code: LanguageCode;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
];

export const locales: Record<LanguageCode, Record<string, string>> = {
  en,
  hi,
  bn,
  ta,
  te,
  mr,
  gu,
  kn,
  ml,
  pa,
  or,
};

export const TRANSLATIONS = locales;

export type TranslationKey = keyof typeof en;

export function translate(lang: LanguageCode, key: string, params?: Record<string, string | number>): string {
  const currentLocale = locales[lang] || locales.en;
  let text = (currentLocale && currentLocale[key]) || locales.en[key] || key;
  
  if (params) {
    Object.entries(params).forEach(([pKey, pVal]) => {
      text = text.replace(new RegExp(`\\\\{${pKey}\\\\}`, 'g'), String(pVal));
    });
  }

  if (!currentLocale || !currentLocale[key]) {
    if ((import.meta as any).env?.DEV) {
      console.warn(`[Missing Translation] language: ${lang} | key: ${key}`);
    }
  }

  return text;
}
