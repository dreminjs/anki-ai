import type { authResources } from '../../auth/i18n/auth.messages';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'auth';
    resources: {
      auth: typeof authResources.ru;
    };
  }
}
