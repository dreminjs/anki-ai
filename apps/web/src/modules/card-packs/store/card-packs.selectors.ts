import { useCardPacksStore } from './card-packs.store';

export const useSelectedPackIds = () =>
  useCardPacksStore((state) => state.selectedPackIds);
export const useSelectedCardIds = () =>
  useCardPacksStore((state) => state.selectedCardIds);
export const useExcludedCardIds = () =>
  useCardPacksStore((state) => state.excludedCardIds);
export const useAddPackId = () =>
  useCardPacksStore((state) => state.addPackId);
export const useRemovePackId = () =>
  useCardPacksStore((state) => state.removePackId);
export const useTogglePackId = () =>
  useCardPacksStore((state) => state.togglePackId);
export const useSetSelectedPackIds = () =>
  useCardPacksStore((state) => state.setSelectedPackIds);
export const useAddCardIds = () =>
  useCardPacksStore((state) => state.addCardIds);
export const useRemoveCardId = () =>
  useCardPacksStore((state) => state.removeCardId);
export const useToggleCardId = () =>
  useCardPacksStore((state) => state.toggleCardId);
export const useTogglePackCard = () =>
  useCardPacksStore((state) => state.togglePackCard);
export const useSetSelectedCardIds = () =>
  useCardPacksStore((state) => state.setSelectedCardIds);
export const useResetCardPacks = () =>
  useCardPacksStore((state) => state.resetCardPacks);
