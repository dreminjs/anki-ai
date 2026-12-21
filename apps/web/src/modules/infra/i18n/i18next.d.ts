import type { authResources } from '../../auth/i18n/auth.messages';
import type { cardPacksResources } from '../../card-packs/i18n/card-packs.messages';
import type { homeResources } from '../../home/i18n/home.messages';
import type { storiesResources } from '../../stories/i18n/stories.messages';
import type { studyResources } from '../../study/i18n/study.messages';
import type { wordsResources } from '../../words/i18n/words.messages';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'auth';
    resources: {
      auth: typeof authResources.ru;
      cardPacks: typeof cardPacksResources.ru;
      home: typeof homeResources.ru;
      stories: typeof storiesResources.ru;
      study: typeof studyResources.ru;
      words: typeof wordsResources.ru;
    };
  }
}
