import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface ActiveLanguageState {
  activeUserLanguageId: string | null;
  activeLanguageCode: string | null;
  setActiveLanguage: (profile: {
    userLanguageId: string;
    languageCode: string;
  }) => void;
  clearActiveLanguage: () => void;
}

const DEFAULT_STATE = {
  activeUserLanguageId: null as string | null,
  activeLanguageCode: null as string | null,
};

export const useActiveLanguageStore = create<ActiveLanguageState>()(
  persist(
    (set) => ({
      ...DEFAULT_STATE,
      setActiveLanguage: ({ userLanguageId, languageCode }) =>
        set({
          activeUserLanguageId: userLanguageId,
          activeLanguageCode: languageCode,
        }),
      clearActiveLanguage: () => set(DEFAULT_STATE),
    }),
    {
      name: 'senso-active-language',
      merge: (persisted, current) => {
        const data = (persisted ?? {}) as Partial<ActiveLanguageState>;
        return {
          ...current,
          activeUserLanguageId:
            typeof data.activeUserLanguageId === 'string'
              ? data.activeUserLanguageId
              : null,
          activeLanguageCode:
            typeof data.activeLanguageCode === 'string'
              ? data.activeLanguageCode
              : null,
        };
      },
    },
  ),
);
