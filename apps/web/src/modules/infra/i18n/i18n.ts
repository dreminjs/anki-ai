import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';
import { authResources } from '../../auth/i18n/auth.messages';
import { cardPacksResources } from '../../card-packs/i18n/card-packs.messages';
import { homeResources } from '../../home/i18n/home.messages';
import { storiesResources } from '../../stories/i18n/stories.messages';
import { studyResources } from '../../study/i18n/study.messages';
import { wordsResources } from '../../words/i18n/words.messages';

export type AppLocale = 'ru' | 'en' | 'de';

export const SUPPORTED_LOCALES: AppLocale[] = ['ru', 'en', 'de'];

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      ru: {
        auth: authResources.ru,
        cardPacks: cardPacksResources.ru,
        home: homeResources.ru,
        stories: storiesResources.ru,
        study: studyResources.ru,
        words: wordsResources.ru,
      },
      en: {
        auth: authResources.en,
        cardPacks: cardPacksResources.en,
        home: homeResources.en,
        stories: storiesResources.en,
        study: studyResources.en,
        words: wordsResources.en,
      },
      de: {
        auth: authResources.de,
        cardPacks: cardPacksResources.de,
        home: homeResources.de,
        stories: storiesResources.de,
        study: studyResources.de,
        words: wordsResources.de,
      },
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

if (typeof document !== 'undefined') {
  const applyHtmlLang = (lng: string) => {
    document.documentElement.lang = lng.slice(0, 2);
  };
  applyHtmlLang(i18n.resolvedLanguage ?? i18n.language ?? 'ru');
  i18n.on('languageChanged', applyHtmlLang);
}

export { i18n };
