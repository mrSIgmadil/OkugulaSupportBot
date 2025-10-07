import russianLocale from '../locales/russian.json';
import englishLocale from '../locales/english.json';
import kyrgyzLocale from '../locales/kyrgyz.json';

export type Language = 'russian' | 'english' | 'kyrgyz';

export const locales = {
  russian: russianLocale,
  english: englishLocale,
  kyrgyz: kyrgyzLocale,
};

export const getLocale = (language: Language) => {
  return locales[language] || locales.russian;
};

export const defaultLanguage: Language = 'russian';

