import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { getAccessToken } from '../../infra/api';
import { useGetMeQuery } from '../../user';
import {
  useAddCollocationMeaning,
  useAddCustomMeaning,
  useCustomMeanings,
  useResetForMeanings,
  useWordSelectionStore,
} from '../store';
import { useSaveSelectedCards } from './use-save-selected-cards';
import { useWordLookup } from './use-word-lookup';

export function useAddWordFlow() {
  const navigate = useNavigate();
  const hasToken = Boolean(getAccessToken());
  const { data: user } = useGetMeQuery({ enabled: hasToken });

  const nativeLanguageCode = user?.userInfo?.nativeLanguage?.code ?? 'ru';
  const [targetLanguageCode, setTargetLanguageCode] = useState('en');
  const [isCustomSheetOpen, setIsCustomSheetOpen] = useState(false);

  const lookup = useWordLookup({ targetLanguageCode, nativeLanguageCode });
  const save = useSaveSelectedCards({
    meanings: lookup.meanings,
    targetLanguageCode,
  });

  const resetForMeanings = useResetForMeanings();
  const addCustomMeaning = useAddCustomMeaning();
  const addCollocationMeaning = useAddCollocationMeaning();
  const customMeanings = useCustomMeanings();

  useEffect(() => {
    resetForMeanings(lookup.meanings.length);
  }, [
    lookup.trimmedQuery,
    targetLanguageCode,
    lookup.meanings.length,
    resetForMeanings,
  ]);

  useEffect(
    () => () => {
      useWordSelectionStore.getState().clearSelection();
    },
    [],
  );

  return {
    navigateBack: () => navigate(-1),
    targetLanguageCode,
    setTargetLanguageCode,
    ...lookup,
    ...save,
    totalAvailableCount: lookup.meanings.length + customMeanings.length,
    isCustomSheetOpen,
    openCustomSheet: () => setIsCustomSheetOpen(true),
    closeCustomSheet: () => setIsCustomSheetOpen(false),
    addCustomMeaning,
    addCollocationMeaning,
  };
}
