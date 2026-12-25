import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { getAccessToken } from '../../../infra/api';
import { notify } from '../../../notifications';
import { useGetMeQuery } from '../../../user';
import { useAddCardMutation } from '../../queries/use-add-card.mutation';
import { useCheckWordQuery } from '../../queries/use-check-word.query';
import { useSetPrefillQuery } from '../../store';
import { SpeakButton } from '../SpeakButton';
import closeIcon from '../UserWordDetailModal/close.svg';
import styles from './GlobalWordLookup.module.css';

const MAX_WORDS = 6;
const MAX_CHARS = 60;

function extractSelectedPhrase(): string | null {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return null;

  const anchorNode = selection.anchorNode;
  if (!anchorNode) return null;

  const hostElement =
    anchorNode.nodeType === Node.ELEMENT_NODE
      ? (anchorNode as HTMLElement)
      : anchorNode.parentElement;

  if (!hostElement) return null;
  if (hostElement.closest('input, textarea, [contenteditable="true"], [data-no-lookup]')) {
    return null;
  }

  // Only trigger on text inside elements marked with lang (e.g. lang="en")
  const langContainer = hostElement.closest('[lang]');
  if (!langContainer) return null;

  const rawText = selection.toString().trim().replace(/\s+/g, ' ');
  if (rawText.length < 2 || rawText.length > MAX_CHARS) return null;

  const wordCount = rawText.split(' ').length;
  if (wordCount > MAX_WORDS) return null;

  // Must contain Latin letters
  if (!/[A-Za-zÀ-ÖØ-öø-ÿ]/.test(rawText)) return null;

  return rawText;
}

export function GlobalWordLookup() {
  const { t } = useTranslation('words');
  const navigate = useNavigate();
  const hasToken = Boolean(getAccessToken());
  const { data: user } = useGetMeQuery({ enabled: hasToken });
  const nativeLanguageCode = user?.userInfo?.nativeLanguage?.code ?? 'ru';

  const [selectedPhrase, setSelectedPhrase] = useState<string | null>(null);
  const [savedPhrase, setSavedPhrase] = useState<string | null>(null);

  const addCardMutation = useAddCardMutation();
  const setPrefillQuery = useSetPrefillQuery();

  const lookupQuery = useCheckWordQuery({
    content: selectedPhrase ?? '',
    targetLanguageCode: 'en',
    nativeLanguageCode,
    enabled: Boolean(selectedPhrase),
  });

  const dismiss = useCallback(() => {
    setSelectedPhrase(null);
    setSavedPhrase(null);
  }, []);

  useEffect(() => {
    let timerId: number | null = null;

    const handleSelectionRelease = () => {
      if (timerId !== null) window.clearTimeout(timerId);
      timerId = window.setTimeout(() => {
        const phrase = extractSelectedPhrase();
        if (phrase) {
          setSavedPhrase(null);
          setSelectedPhrase(phrase);
        }
      }, 120);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        dismiss();
      }
    };

    document.addEventListener('mouseup', handleSelectionRelease);
    document.addEventListener('touchend', handleSelectionRelease);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      if (timerId !== null) window.clearTimeout(timerId);
      document.removeEventListener('mouseup', handleSelectionRelease);
      document.removeEventListener('touchend', handleSelectionRelease);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [dismiss]);

  if (!selectedPhrase) {
    return null;
  }

  const firstMeaning = lookupQuery.data?.translations?.[0] ?? null;
  const lemma = lookupQuery.data?.output?.trim() || selectedPhrase;
  const frequency = lookupQuery.data?.frequency;
  const frequencyLabel = frequency
    ? t(`addWord.frequency.${frequency}` as 'addWord.frequency.EVERYDAY')
    : null;
  const isAlreadyInVocabulary = Boolean(firstMeaning?.inVocabulary);
  const isSaved = savedPhrase === selectedPhrase || isAlreadyInVocabulary;

  const handleSave = async () => {
    if (!firstMeaning || isSaved || addCardMutation.isPending) return;

    try {
      await addCardMutation.mutateAsync([
        {
          meaningId: firstMeaning.id,
          word: lemma,
          translation: firstMeaning.translation,
          targetLanguageCode: 'en',
          partOfSpeech: firstMeaning.partOfSpeech,
          customExample: firstMeaning.example || undefined,
        },
      ]);
      setSavedPhrase(selectedPhrase);
      notify.success(`«${lemma}» добавлено в словарь`);
    } catch {
      notify.error('Не удалось сохранить слово');
    }
  };

  const handleOpenBreakdown = () => {
    setPrefillQuery(lemma);
    dismiss();
    void navigate('/words/new');
  };

  return (
    <aside
      className={styles.overlay}
      data-no-lookup="true"
      role="dialog"
      aria-label={selectedPhrase}
    >
      <div className={styles.card}>
        <div className={styles.topRow}>
          <div className={styles.wordBlock}>
            <span className={styles.word} lang="en">
              {selectedPhrase}
            </span>
            {firstMeaning?.partOfSpeech && (
              <span className={styles.pos}>{firstMeaning.partOfSpeech}</span>
            )}
            {frequencyLabel && (
              <span className={styles.frequencyPill}>{frequencyLabel}</span>
            )}
          </div>

          <div className={styles.topActions}>
            <SpeakButton
              text={selectedPhrase}
              languageCode="en"
              ariaLabel="Прослушать"
              size="sm"
            />
            <button
              type="button"
              className={styles.closeButton}
              aria-label="Закрыть"
              onClick={dismiss}
            >
              <img src={closeIcon} alt="" width={16} height={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {lookupQuery.isFetching && !firstMeaning ? (
          <div className={styles.loadingState} aria-busy="true">
            <div className={styles.loadingBarShort} />
            <div className={styles.loadingBarLong} />
          </div>
        ) : firstMeaning ? (
          <>
            <p className={styles.translation}>{firstMeaning.translation}</p>

            {firstMeaning.explanation && (
              <p className={styles.explanation} lang="en">
                {firstMeaning.explanation}
              </p>
            )}

            {firstMeaning.example && (
              <div className={styles.exampleRow}>
                <p className={styles.example} lang="en">
                  “{firstMeaning.example}”
                </p>
                <SpeakButton
                  text={firstMeaning.example}
                  languageCode="en"
                  ariaLabel="Прослушать пример"
                  size="sm"
                />
              </div>
            )}

            <div className={styles.actionsRow}>
              <button
                type="button"
                className={isSaved ? styles.savedButton : styles.saveButton}
                disabled={isSaved || addCardMutation.isPending}
                onClick={() => void handleSave()}
              >
                {addCardMutation.isPending
                  ? 'Сохраняем...'
                  : isSaved
                    ? 'В словаре'
                    : '+ В словарь'}
              </button>

              <button
                type="button"
                className={styles.detailsLink}
                onClick={handleOpenBreakdown}
              >
                Разобрать →
              </button>
            </div>
          </>
        ) : (
          <button
            type="button"
            className={styles.saveButton}
            onClick={handleOpenBreakdown}
          >
            Разобрать в словаре →
          </button>
        )}
      </div>
    </aside>
  );
}
