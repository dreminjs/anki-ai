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
import { normalizePhraseText } from '../helpers/verb-lemmas';
import type { StoryGlossaryEntry, StoryItem } from '../models/stories.interface';

export interface SelectedStoryWord {
  normalizedWord: string;
  displayWord: string;
  meaningId?: string;
  frequency?: 'EVERYDAY' | 'COMMON' | 'RARE' | 'ARCHAIC' | null;
  entry: StoryGlossaryEntry | null;
}

export function useStoryWordSelection(story: StoryItem) {
  const { t } = useTranslation('stories');
  const navigate = useNavigate();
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

  const shouldLookupLive = Boolean(selectedWord && !selectedWord.entry);

  const liveLookupQuery = useCheckWordQuery({
    content: selectedWord?.normalizedWord || selectedWord?.displayWord || '',
    targetLanguageCode: story.languageCode,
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

  const unknownWordsSet = useMemo(() => {
    const next = new Set<string>();
    for (const word of story.unknownWords) {
      const normalized = normalizePhraseText(word);
      if (normalized) next.add(normalized);
    }
    for (const glossaryKey of Object.keys(story.glossary)) {
      const normalized = normalizePhraseText(glossaryKey);
      if (normalized) next.add(normalized);
    }
    return next;
  }, [story.unknownWords, story.glossary]);

  const vocabWordsSet = useMemo(() => {
    const next = new Set<string>();
    if (hasToken && myCardsQuery.data?.pages) {
      for (const page of myCardsQuery.data.pages) {
        for (const card of page.items) {
          const normalized = normalizePhraseText(card.word);
          if (normalized) next.add(normalized);
          const lexemeWord = card.lexemeMeaning?.word
            ? normalizePhraseText(card.lexemeMeaning.word)
            : '';
          if (lexemeWord) next.add(lexemeWord);
        }
      }
    }
    for (const word of savedWords) {
      const normalized = normalizePhraseText(word);
      if (normalized) next.add(normalized);
    }
    return next;
  }, [hasToken, myCardsQuery.data, savedWords]);

  const selectWord = (normalizedWord: string, displayWord: string) => {
    const normalizedKey = normalizePhraseText(normalizedWord);
    const displayKey = normalizePhraseText(displayWord);
    const entry =
      story.glossary[normalizedKey] ??
      story.glossary[displayKey] ??
      story.glossary[normalizedWord] ??
      null;
    setSelectedWord({
      normalizedWord: normalizedKey,
      displayWord,
      entry,
    });
  };

  const clearSelection = () => {
    setSelectedWord(null);
  };

  const saveSelectedWord = async () => {
    if (!resolvedSelectedWord?.entry) {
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
    openAddWordPage,
  };
}
