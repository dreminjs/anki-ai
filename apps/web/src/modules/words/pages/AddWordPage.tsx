import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { GhostMascot, pluralizeRu } from '../../home';
import { getAccessToken } from '../../infra/api';
import { notify } from '../../notifications';
import { useGetMeQuery } from '../../user';
import { QUICK_DEMO_WORDS } from '../helpers/words.mock';
import { useDebouncedValue } from '../hooks/use-debounced-value';
import type {
  CustomMeaningDraft,
  SaveWordCardItem,
  WordCollocation,
} from '../models/words.interface';
import { useAddCardMutation } from '../queries/use-add-card.mutation';
import { useCheckWordQuery } from '../queries/use-check-word.query';
import {
  CustomMeaningSheet,
  LanguageProfilePill,
  MeaningOptionCard,
  WordBreakdownCard,
} from '../ui';
import styles from './AddWordPage.module.css';

export function AddWordPage() {
  const { t, i18n } = useTranslation('words');
  const navigate = useNavigate();
  const hasToken = Boolean(getAccessToken());
  const { data: user } = useGetMeQuery({ enabled: hasToken });

  const nativeLanguageCode = user?.userInfo?.nativeLanguage?.code ?? 'ru';
  const [targetLanguageCode, setTargetLanguageCode] = useState('en');

  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query.trim(), 320);

  const [selectedIndices, setSelectedIndices] = useState<number[]>([]);
  const [customExamplesByIdx, setCustomExamplesByIdx] = useState<
    Record<number, string>
  >({});
  const [customMeanings, setCustomMeanings] = useState<CustomMeaningDraft[]>(
    [],
  );
  const [selectedCustomIds, setSelectedCustomIds] = useState<string[]>([]);
  const [isCustomSheetOpen, setIsCustomSheetOpen] = useState(false);

  const { data: lookupResult, isFetching } = useCheckWordQuery({
    content: debouncedQuery,
    targetLanguageCode,
    nativeLanguageCode,
  });

  const { mutateAsync: saveCards, isPending: isSubmitting } =
    useAddCardMutation();

  const meanings = lookupResult?.translations ?? [];
  const resolvedWord =
    lookupResult?.output?.trim() || debouncedQuery || query.trim();

  // Reset selections when the resolved word changes; auto-select first meaning
  useEffect(() => {
    setCustomExamplesByIdx({});
    setCustomMeanings([]);
    setSelectedCustomIds([]);

    if (meanings.length > 0) {
      setSelectedIndices([0]);
    } else {
      setSelectedIndices([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedQuery, targetLanguageCode, meanings.length]);

  const toggleMeaningIndex = (idx: number) => {
    setSelectedIndices((prev) =>
      prev.includes(idx) ? prev.filter((item) => item !== idx) : [...prev, idx],
    );
  };

  const toggleCustomMeaning = (tempId: string) => {
    setSelectedCustomIds((prev) =>
      prev.includes(tempId)
        ? prev.filter((id) => id !== tempId)
        : [...prev, tempId],
    );
  };

  const handleAddCustomMeaning = (payload: {
    translation: string;
    example: string;
  }) => {
    const tempId = crypto.randomUUID();
    const nextItem: CustomMeaningDraft = {
      tempId,
      word: resolvedWord,
      translation: payload.translation,
      example: payload.example,
    };
    setCustomMeanings((prev) => [...prev, nextItem]);
    setSelectedCustomIds((prev) => [...prev, tempId]);
  };

  const handleSelectCollocation = (collocation: WordCollocation) => {
    const exists = customMeanings.some(
      (item) => item.word.toLowerCase() === collocation.phrase.toLowerCase(),
    );
    if (exists) return;

    const tempId = crypto.randomUUID();
    const nextItem: CustomMeaningDraft = {
      tempId,
      word: collocation.phrase,
      translation: collocation.translation,
      example: '',
      partOfSpeech: 'phrase',
    };
    setCustomMeanings((prev) => [...prev, nextItem]);
    setSelectedCustomIds((prev) => [...prev, tempId]);
  };

  const totalSelectedCount = selectedIndices.length + selectedCustomIds.length;
  const totalAvailableCount = meanings.length + customMeanings.length;

  const handleSaveSelected = async () => {
    if (totalSelectedCount === 0) return;

    const payload: SaveWordCardItem[] = [];

    for (const idx of selectedIndices) {
      const option = meanings[idx];
      if (!option) continue;
      payload.push({
        meaningId: option.id,
        word: option.word,
        translation: option.translation,
        targetLanguageCode,
        partOfSpeech: option.partOfSpeech,
        customExample: customExamplesByIdx[idx],
      });
    }

    for (const item of customMeanings) {
      if (!selectedCustomIds.includes(item.tempId)) continue;
      payload.push({
        word: item.word,
        translation: item.translation,
        targetLanguageCode,
        partOfSpeech: item.partOfSpeech,
        customExample: item.example,
      });
    }

    try {
      await saveCards(payload);
      notify.success(t('addWord.successToast', { count: payload.length }));
      navigate('/');
    } catch {
      notify.error(t('addWord.errorToast'));
    }
  };

  const formatSubmitLabel = () => {
    if (isSubmitting) return t('addWord.submitting');
    if (totalSelectedCount === 0) return t('addWord.submitEmpty');
    if (totalSelectedCount === 1) return t('addWord.submitOne');

    const wordForm = (i18n.language || 'ru').startsWith('ru')
      ? pluralizeRu(totalSelectedCount, ['карточку', 'карточки', 'карточек'])
      : 'cards';

    return t('addWord.submitMany', {
      count: totalSelectedCount,
      wordForm,
    });
  };

  const showResults = debouncedQuery.length >= 2;
  const frequencyLabel = lookupResult?.frequency
    ? t(
        `addWord.frequency.${lookupResult.frequency}` as 'addWord.frequency.EVERYDAY',
      )
    : null;

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.headerLeft}>
          <button
            type="button"
            className={styles.backButton}
            aria-label={t('addWord.backAriaLabel')}
            onClick={() => navigate(-1)}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M12.5 4.5L7 10L12.5 15.5"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <h1 className={styles.title}>{t('addWord.title')}</h1>
        </div>

        <LanguageProfilePill
          value={targetLanguageCode}
          onChange={setTargetLanguageCode}
        />
      </header>

      <main className={styles.main}>
        <div className={styles.searchBar}>
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
            className={styles.searchIcon}
          >
            <circle
              cx="9"
              cy="9"
              r="5.75"
              stroke="currentColor"
              strokeWidth="1.7"
            />
            <path
              d="M13.5 13.5L17 17"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
            />
          </svg>

          <input
            type="text"
            value={query}
            autoFocus
            placeholder={t('addWord.searchPlaceholder')}
            className={styles.searchInput}
            onChange={(event) => setQuery(event.target.value)}
          />

          {query.length > 0 && (
            <button
              type="button"
              className={styles.clearButton}
              aria-label={t('addWord.clearAriaLabel')}
              onClick={() => setQuery('')}
            >
              <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
                <path
                  d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>

        {!showResults ? (
          <section className={styles.emptyState}>
            <GhostMascot size={76} />
            <h2 className={styles.emptyTitle}>{t('addWord.emptyTitle')}</h2>
            <p className={styles.emptyHint}>{t('addWord.emptyHint')}</p>

            <div className={styles.quickChips}>
              {QUICK_DEMO_WORDS.map((sampleWord) => (
                <button
                  key={sampleWord}
                  type="button"
                  className={styles.quickChip}
                  lang="en"
                  onClick={() => setQuery(sampleWord)}
                >
                  {sampleWord}
                </button>
              ))}
            </div>
          </section>
        ) : (
          <>
            {isFetching && !lookupResult && (
              <p className={styles.loadingState}>{t('addWord.loading')}</p>
            )}

            {lookupResult?.valid === 'TYPO' && lookupResult.output && (
              <button
                type="button"
                className={styles.typoBanner}
                onClick={() => setQuery(lookupResult.output ?? query)}
              >
                <span>{t('addWord.typoPrefix')}</span>
                <strong lang="en">{lookupResult.output} →</strong>
              </button>
            )}

            {lookupResult?.valid === 'INVALID' && (
              <p className={styles.invalidNote}>{t('addWord.invalidHint')}</p>
            )}

            <div className={styles.wordBanner}>
              <div className={styles.wordBannerLeft}>
                <div className={styles.wordHeadingRow}>
                  <span className={styles.wordDisplay} lang="en">
                    {resolvedWord}
                  </span>
                  {frequencyLabel && (
                    <span className={styles.frequencyBadge}>
                      {frequencyLabel}
                    </span>
                  )}
                </div>

                {totalAvailableCount > 0 && (
                  <span className={styles.selectionMeta}>
                    {t('addWord.foundCount', {
                      selected: totalSelectedCount,
                      total: totalAvailableCount,
                    })}
                  </span>
                )}
              </div>

              <GhostMascot
                size={46}
                phase={isFetching ? 'writing' : 'idle'}
              />
            </div>

            {lookupResult?.wordBreakdown && (
              <WordBreakdownCard
                breakdown={lookupResult.wordBreakdown}
                onSelectCollocation={handleSelectCollocation}
              />
            )}

            <div className={styles.cardsList}>
              {meanings.map((option, idx) => (
                <MeaningOptionCard
                  key={option.id ?? `${option.word}-${option.translation}-${idx}`}
                  word={option.word}
                  targetLanguageCode={targetLanguageCode}
                  translation={option.translation}
                  partOfSpeech={option.partOfSpeech}
                  cefrLevel={option.cefrLevel}
                  explanation={option.explanationTranslation}
                  example={option.example}
                  customExample={customExamplesByIdx[idx]}
                  isSelected={selectedIndices.includes(idx)}
                  onToggle={() => toggleMeaningIndex(idx)}
                  onSaveCustomExample={(nextExample) =>
                    setCustomExamplesByIdx((prev) => ({
                      ...prev,
                      [idx]: nextExample,
                    }))
                  }
                />
              ))}

              {customMeanings.map((item) => (
                <MeaningOptionCard
                  key={item.tempId}
                  word={item.word}
                  targetLanguageCode={targetLanguageCode}
                  translation={
                    item.word.toLowerCase() !== resolvedWord.toLowerCase()
                      ? `${item.word} — ${item.translation}`
                      : item.translation
                  }
                  customExample={item.example}
                  isSelected={selectedCustomIds.includes(item.tempId)}
                  isCustomMeaning
                  onToggle={() => toggleCustomMeaning(item.tempId)}
                  onSaveCustomExample={(nextExample) =>
                    setCustomMeanings((prev) =>
                      prev.map((entry) =>
                        entry.tempId === item.tempId
                          ? { ...entry, example: nextExample }
                          : entry,
                      ),
                    )
                  }
                />
              ))}
            </div>

            <button
              type="button"
              className={styles.customTriggerButton}
              onClick={() => setIsCustomSheetOpen(true)}
            >
              {t('addWord.customSheet.triggerButton')}
            </button>

            <div className={styles.submitWrapper}>
              <button
                type="button"
                disabled={totalSelectedCount === 0 || isSubmitting}
                className={styles.submitButton}
                onClick={() => void handleSaveSelected()}
              >
                {formatSubmitLabel()}
              </button>
            </div>
          </>
        )}
      </main>

      <CustomMeaningSheet
        isOpen={isCustomSheetOpen}
        word={resolvedWord}
        targetLanguageCode={targetLanguageCode}
        onAdd={handleAddCustomMeaning}
        onClose={() => setIsCustomSheetOpen(false)}
      />
    </div>
  );
}
