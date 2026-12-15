import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CardPacksState } from '../models/card-pack.interface';

export const useCardPacksStore = create<CardPacksState>()(
  persist(
    (set) => ({
      selectedPackIds: [],
      selectedCardIds: [],
      addPackId: (packId) =>
        set((state) =>
          state.selectedPackIds.includes(packId)
            ? state
            : { selectedPackIds: [...state.selectedPackIds, packId] },
        ),
      removePackId: (packId) =>
        set((state) => ({
          selectedPackIds: state.selectedPackIds.filter((id) => id !== packId),
        })),
      togglePackId: (packId) =>
        set((state) => ({
          selectedPackIds: state.selectedPackIds.includes(packId)
            ? state.selectedPackIds.filter((id) => id !== packId)
            : [...state.selectedPackIds, packId],
        })),
      setSelectedPackIds: (selectedPackIds) => set({ selectedPackIds }),
      addCardIds: (cardIds) =>
        set((state) => ({
          selectedCardIds: Array.from(
            new Set([...state.selectedCardIds, ...cardIds]),
          ),
        })),
      removeCardId: (cardId) =>
        set((state) => ({
          selectedCardIds: state.selectedCardIds.filter((id) => id !== cardId),
        })),
      toggleCardId: (cardId) =>
        set((state) => ({
          selectedCardIds: state.selectedCardIds.includes(cardId)
            ? state.selectedCardIds.filter((id) => id !== cardId)
            : [...state.selectedCardIds, cardId],
        })),
      setSelectedCardIds: (selectedCardIds) => set({ selectedCardIds }),
      resetCardPacks: () =>
        set({ selectedPackIds: [], selectedCardIds: [] }),
    }),
    {
      name: 'anki-ai-card-packs',
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<CardPacksState> | undefined;
        return {
          ...currentState,
          ...persisted,
          selectedPackIds: Array.isArray(persisted?.selectedPackIds)
            ? persisted.selectedPackIds
            : [],
          selectedCardIds: Array.isArray(persisted?.selectedCardIds)
            ? persisted.selectedCardIds
            : [],
        };
      },
    },
  ),
);
