import { create } from 'zustand';
import { generateUuid } from '../../../shared/helpers/generate-uuid';
import type {
  CustomMeaningDraft,
  WordCollocation,
} from '../models/words.interface';

export interface WordSelectionState {
  prefillQuery: string;
  selectedIndices: number[];
  customExamplesByIdx: Record<number, string>;
  customMeanings: CustomMeaningDraft[];
  selectedCustomIds: string[];
  setPrefillQuery: (query: string) => void;
  clearPrefillQuery: () => void;
  resetForMeanings: (meaningsCount: number) => void;
  toggleMeaningIndex: (idx: number) => void;
  setMeaningCustomExample: (idx: number, nextExample: string) => void;
  toggleCustomMeaning: (tempId: string) => void;
  addCustomMeaning: (
    word: string,
    payload: { translation: string; example: string },
  ) => void;
  addCollocationMeaning: (collocation: WordCollocation) => void;
  updateCustomMeaningExample: (tempId: string, nextExample: string) => void;
  clearSelection: () => void;
}

export const useWordSelectionStore = create<WordSelectionState>((set) => ({
  prefillQuery: '',
  selectedIndices: [],
  customExamplesByIdx: {},
  customMeanings: [],
  selectedCustomIds: [],

  setPrefillQuery: (query) => set({ prefillQuery: query.trim() }),

  clearPrefillQuery: () => set({ prefillQuery: '' }),

  resetForMeanings: (meaningsCount) =>
    set({
      customExamplesByIdx: {},
      customMeanings: [],
      selectedCustomIds: [],
      selectedIndices: meaningsCount > 0 ? [0] : [],
    }),

  toggleMeaningIndex: (idx) =>
    set((state) => ({
      selectedIndices: state.selectedIndices.includes(idx)
        ? state.selectedIndices.filter((item) => item !== idx)
        : [...state.selectedIndices, idx],
    })),

  setMeaningCustomExample: (idx, nextExample) =>
    set((state) => ({
      customExamplesByIdx: {
        ...state.customExamplesByIdx,
        [idx]: nextExample,
      },
    })),

  toggleCustomMeaning: (tempId) =>
    set((state) => ({
      selectedCustomIds: state.selectedCustomIds.includes(tempId)
        ? state.selectedCustomIds.filter((id) => id !== tempId)
        : [...state.selectedCustomIds, tempId],
    })),

  addCustomMeaning: (word, payload) =>
    set((state) => {
      const tempId = generateUuid();
      return {
        customMeanings: [
          ...state.customMeanings,
          {
            tempId,
            word,
            translation: payload.translation,
            example: payload.example,
          },
        ],
        selectedCustomIds: [...state.selectedCustomIds, tempId],
      };
    }),

  addCollocationMeaning: (collocation) =>
    set((state) => {
      const exists = state.customMeanings.some(
        (item) => item.word.toLowerCase() === collocation.phrase.toLowerCase(),
      );
      if (exists) return state;

      const tempId = generateUuid();
      return {
        customMeanings: [
          ...state.customMeanings,
          {
            tempId,
            word: collocation.phrase,
            translation: collocation.translation,
            example: '',
            partOfSpeech: 'phrase',
          },
        ],
        selectedCustomIds: [...state.selectedCustomIds, tempId],
      };
    }),

  updateCustomMeaningExample: (tempId, nextExample) =>
    set((state) => ({
      customMeanings: state.customMeanings.map((entry) =>
        entry.tempId === tempId ? { ...entry, example: nextExample } : entry,
      ),
    })),

  clearSelection: () =>
    set({
      selectedIndices: [],
      customExamplesByIdx: {},
      customMeanings: [],
      selectedCustomIds: [],
    }),
}));
