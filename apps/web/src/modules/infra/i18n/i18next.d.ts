import type { authResources } from '../../auth/i18n/auth.messages';
import type { homeResources } from '../../home/i18n/home.messages';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'auth';
    resources: {
      auth: typeof authResources.ru;
      home: typeof homeResources.ru;
    };
  }
}
