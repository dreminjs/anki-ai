import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { authResources } from '../../auth/i18n/auth.messages';

export type AppLocale = 'ru' | 'en' | 'de';

export const SUPPORTED_LOCALES: AppLocale[] = ['ru', 'en', 'de'];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ru: { auth: authResources.ru },
      en: { auth: authResources.en },
      de: { auth: authResources.de },
    },
    supportedLngs: SUPPORTED_LOCALES,
    fallbackLng: 'ru',
    defaultNS: 'auth',
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage'],
      lookupLocalStorage: 'anki-ai-locale',
    },
  });

export { i18n };
