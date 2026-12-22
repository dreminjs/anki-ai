import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { getAccessToken } from '../../infra/api';
import { notify } from '../../notifications';
import { useGetMeQuery } from '../../user';
import {
  useAddCardMutation,
  useCheckWordQuery,
  useGetMyCardsQuery,
  useSetPrefillQuery,
} from '../../words';
import type { StoryGlossaryEntry } from '../models/stories.interface';
import { useStoryQuery } from '../queries/use-story.query';

export interface SelectedStoryWord {
  normalizedWord: string;
  displayWord: string;
  meaningId?: string;
  frequency?: 'EVERYDAY' | 'COMMON' | 'RARE' | 'ARCHAIC' | null;
  entry: StoryGlossaryEntry | null;
}

export function useStoryReader(storyId: string | undefined) {
  const { t } = useTranslation('stories');
  const navigate = useNavigate();
  const storyQuery = useStoryQuery(storyId);
  const addCardMutation = useAddCardMutation();
  const setPrefillQuery = useSetPrefillQuery();
  const hasToken = Boolean(getAccessToken());
  const { data: user } = useGetMeQuery({ enabled: hasToken });
  const myCardsQuery = useGetMyCardsQuery({ limit: 50 });
  const nativeLanguageCode = user?.userInfo?.nativeLanguage?.code ?? 'ru';

  const [selectedWord, setSelectedWord] = useState<SelectedStoryWord | null>(
    null,
  );
  const [savedWords, setSavedWords] = useState<Set<string>>(() => new Set());

  const story = storyQuery.data ?? null;

  const shouldLookupLive = Boolean(
    story && selectedWord && !selectedWord.entry,
  );

  const liveLookupQuery = useCheckWordQuery({
    content: selectedWord?.displayWord ?? '',
    targetLanguageCode: story?.languageCode ?? 'en',
    nativeLanguageCode,
    enabled: shouldLookupLive,
  });

  const resolvedSelectedWord = useMemo<SelectedStoryWord | null>(() => {
    if (!selectedWord) return null;
    if (selectedWord.entry) return selectedWord;

    const firstMeaning = liveLookupQuery.data?.translations?.[0];
    if (!firstMeaning) return selectedWord;

    const lemma =
      liveLookupQuery.data?.output?.trim() || selectedWord.displayWord;

    return {
      ...selectedWord,
      meaningId: firstMeaning.id,
      frequency: liveLookupQuery.data?.frequency,
      entry: {
        word: selectedWord.displayWord,
        lemma,
        translation: firstMeaning.translation,
        partOfSpeech: firstMeaning.partOfSpeech,
        explanation: firstMeaning.explanation ?? '',
        example: firstMeaning.example ?? '',
      },
    };
  }, [selectedWord, liveLookupQuery.data]);

  const unknownWordsSet = useMemo(
    () =>
      new Set(
        (story?.unknownWords ?? []).map((word) => word.trim().toLowerCase()),
      ),
    [story],
  );

  const vocabWordsSet = useMemo(() => {
    const next = new Set<string>();
    if (hasToken && myCardsQuery.data?.pages) {
      for (const page of myCardsQuery.data.pages) {
        for (const card of page.items) {
          const normalized = card.word.trim().toLowerCase();
          if (normalized) next.add(normalized);
          const lexemeWord = card.lexemeMeaning?.word?.trim().toLowerCase();
          if (lexemeWord) next.add(lexemeWord);
        }
      }
    }
    for (const word of savedWords) {
      next.add(word.toLowerCase());
    }
    return next;
  }, [hasToken, myCardsQuery.data, savedWords]);

  const selectWord = (normalizedWord: string, displayWord: string) => {
    if (!story) return;

    const entry = story.glossary[normalizedWord] ?? null;
    setSelectedWord({
      normalizedWord,
      displayWord,
      entry,
    });
  };

  const clearSelection = () => {
    setSelectedWord(null);
  };

  const saveSelectedWord = async () => {
    if (!story || !resolvedSelectedWord?.entry) {
      return;
    }

    const { entry, normalizedWord, meaningId } = resolvedSelectedWord;
    if (savedWords.has(normalizedWord) || addCardMutation.isPending) {
      return;
    }

    try {
      await addCardMutation.mutateAsync([
        {
          meaningId,
          word: entry.lemma,
          translation: entry.translation,
          targetLanguageCode: story.languageCode,
          partOfSpeech: entry.partOfSpeech,
          customExample: entry.example || undefined,
        },
      ]);

      setSavedWords((prev) => {
        const next = new Set(prev);
        next.add(normalizedWord);
        return next;
      });
      notify.success(t('reader.savedToast', { word: entry.word }));
    } catch {
      notify.error(t('reader.saveErrorToast'));
    }
  };

  const navigateBack = () => {
    void navigate('/read');
  };

  const openAddWordPage = () => {
    const wordToLookup =
      resolvedSelectedWord?.entry?.lemma ??
      resolvedSelectedWord?.displayWord ??
      '';
    if (wordToLookup.trim()) {
      setPrefillQuery(wordToLookup.trim());
    }
    void navigate('/words/new');
  };

  return {
    story,
    isLoading: storyQuery.isPending,
    unknownWordsSet,
    vocabWordsSet,
    selectedWord: resolvedSelectedWord,
    isLookingUpWord: shouldLookupLive && liveLookupQuery.isFetching,
    selectWord,
    clearSelection,
    isSelectedWordSaved: resolvedSelectedWord
      ? savedWords.has(resolvedSelectedWord.normalizedWord)
      : false,
    isSavingWord: addCardMutation.isPending,
    saveSelectedWord,
    navigateBack,
    openAddWordPage,
  };
}
