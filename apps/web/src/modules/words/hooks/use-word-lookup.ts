import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useCheckWordQuery } from '../queries/use-check-word.query';
import { useClearPrefillQuery, usePrefillQuery } from '../store';

interface UseWordLookupParams {
  targetLanguageCode: string;
  nativeLanguageCode: string;
}

export function useWordLookup({
  targetLanguageCode,
  nativeLanguageCode,
}: UseWordLookupParams) {
  const { t } = useTranslation('words');
  const prefillQuery = usePrefillQuery();
  const clearPrefillQuery = useClearPrefillQuery();
  const [query, setQuery] = useState(() => prefillQuery);
  const trimmedQuery = query.trim();

  useEffect(() => {
    if (!prefillQuery) return;
    setQuery(prefillQuery);
    clearPrefillQuery();
  }, [prefillQuery, clearPrefillQuery]);

  const {
    data: lookupResult,
    isFetching,
    isError,
  } = useCheckWordQuery({
    content: trimmedQuery,
    targetLanguageCode,
    nativeLanguageCode,
  });

  const meanings = lookupResult?.translations ?? [];
  const resolvedWord = lookupResult?.output?.trim() || trimmedQuery;
  const frequencyLabel = lookupResult?.frequency
    ? t(
        `addWord.frequency.${lookupResult.frequency}` as 'addWord.frequency.EVERYDAY',
      )
    : null;

  return {
    query,
    setQuery,
    trimmedQuery,
    showResults: trimmedQuery.length >= 2,
    lookupResult,
    isFetching,
    isError,
    meanings,
    resolvedWord,
    frequencyLabel,
  };
}
