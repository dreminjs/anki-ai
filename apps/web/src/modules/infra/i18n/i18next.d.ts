import type { authResources } from '../../auth/i18n/auth.messages';
import type { homeResources } from '../../home/i18n/home.messages';
import type { wordsResources } from '../../words/i18n/words.messages';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'auth';
    resources: {
      auth: typeof authResources.ru;
      home: typeof homeResources.ru;
      words: typeof wordsResources.ru;
    };
  }
}
