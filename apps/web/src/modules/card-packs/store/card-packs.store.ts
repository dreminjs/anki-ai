import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CardPacksState } from '../models/card-pack.interface';

export const useCardPacksStore = create<CardPacksState>()(
  persist(
    (set) => ({
      selectedPackIds: [],
      selectedCardIds: [],
      excludedCardIds: [],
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
      togglePackId: (packId, packCardIds) =>
        set((state) => {
          const isSelected = state.selectedPackIds.includes(packId);
          const packSet = packCardIds ? new Set(packCardIds) : null;

          if (isSelected) {
            return {
              selectedPackIds: state.selectedPackIds.filter(
                (id) => id !== packId,
              ),
              ...(packSet
                ? {
                    excludedCardIds: state.excludedCardIds.filter(
                      (id) => !packSet.has(id),
                    ),
                    selectedCardIds: state.selectedCardIds.filter(
                      (id) => !packSet.has(id),
                    ),
                  }
                : {}),
            };
          }

          return {
            selectedPackIds: [...state.selectedPackIds, packId],
            ...(packSet
              ? {
                  excludedCardIds: state.excludedCardIds.filter(
                    (id) => !packSet.has(id),
                  ),
                }
              : {}),
          };
        }),
      setSelectedPackIds: (selectedPackIds) => set({ selectedPackIds }),
      addCardIds: (cardIds) =>
        set((state) => {
          const addedSet = new Set(cardIds);
          return {
            selectedCardIds: Array.from(
              new Set([...state.selectedCardIds, ...cardIds]),
            ),
            excludedCardIds: state.excludedCardIds.filter(
              (id) => !addedSet.has(id),
            ),
          };
        }),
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
      togglePackCard: (cardId, isPackSelected) =>
        set((state) => {
          if (isPackSelected) {
            const isExcluded = state.excludedCardIds.includes(cardId);
            return {
              excludedCardIds: isExcluded
                ? state.excludedCardIds.filter((id) => id !== cardId)
                : [...state.excludedCardIds, cardId],
              selectedCardIds: state.selectedCardIds.filter(
                (id) => id !== cardId,
              ),
            };
          }

          return {
            selectedCardIds: state.selectedCardIds.includes(cardId)
              ? state.selectedCardIds.filter((id) => id !== cardId)
              : [...state.selectedCardIds, cardId],
          };
        }),
      setSelectedCardIds: (selectedCardIds) => set({ selectedCardIds }),
      resetCardPacks: () =>
        set({
          selectedPackIds: [],
          selectedCardIds: [],
          excludedCardIds: [],
        }),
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
          excludedCardIds: Array.isArray(persisted?.excludedCardIds)
            ? persisted.excludedCardIds
            : [],
        };
      },
    },
  ),
);
