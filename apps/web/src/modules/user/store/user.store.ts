import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { UserState } from '../models/user.interface';

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      pendingEmail: null,
      setPendingEmail: (pendingEmail) => set({ pendingEmail }),
      resetUser: () => set({ pendingEmail: null }),
    }),
    {
      name: 'anki-ai-user',
    },
  ),
);
