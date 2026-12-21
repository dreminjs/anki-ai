import { useWordSelectionStore } from './word-selection.store';

export const usePrefillQuery = () =>
  useWordSelectionStore((state) => state.prefillQuery);

export const useSetPrefillQuery = () =>
  useWordSelectionStore((state) => state.setPrefillQuery);

export const useClearPrefillQuery = () =>
  useWordSelectionStore((state) => state.clearPrefillQuery);

export const useSelectedIndices = () =>
  useWordSelectionStore((state) => state.selectedIndices);

export const useCustomExamplesByIdx = () =>
  useWordSelectionStore((state) => state.customExamplesByIdx);

export const useCustomMeanings = () =>
  useWordSelectionStore((state) => state.customMeanings);

export const useSelectedCustomIds = () =>
  useWordSelectionStore((state) => state.selectedCustomIds);

export const useSelectedCount = () =>
  useWordSelectionStore(
    (state) => state.selectedIndices.length + state.selectedCustomIds.length,
  );

export const useResetForMeanings = () =>
  useWordSelectionStore((state) => state.resetForMeanings);

export const useToggleMeaningIndex = () =>
  useWordSelectionStore((state) => state.toggleMeaningIndex);

export const useSetMeaningCustomExample = () =>
  useWordSelectionStore((state) => state.setMeaningCustomExample);

export const useToggleCustomMeaning = () =>
  useWordSelectionStore((state) => state.toggleCustomMeaning);

export const useAddCustomMeaning = () =>
  useWordSelectionStore((state) => state.addCustomMeaning);

export const useAddCollocationMeaning = () =>
  useWordSelectionStore((state) => state.addCollocationMeaning);

export const useUpdateCustomMeaningExample = () =>
  useWordSelectionStore((state) => state.updateCustomMeaningExample);
