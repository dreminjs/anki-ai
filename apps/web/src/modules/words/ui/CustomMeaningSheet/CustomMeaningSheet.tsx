import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { buildCustomExampleSuggestion } from '../../helpers/words.mock';
import styles from './CustomMeaningSheet.module.css';

export interface CustomMeaningSheetProps {
  isOpen: boolean;
  word: string;
  targetLanguageCode?: string;
  onAdd: (payload: { translation: string; example: string }) => void;
  onClose: () => void;
}

export function CustomMeaningSheet({
  isOpen,
  word,
  targetLanguageCode = 'en',
  onAdd,
  onClose,
}: CustomMeaningSheetProps) {
  const { t } = useTranslation('words');
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const translationRef = useRef<HTMLInputElement | null>(null);

  const [translation, setTranslation] = useState('');
  const [example, setExample] = useState('');
  const [ghostExample, setGhostExample] = useState<string | null>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setTranslation('');
      setExample('');
      setGhostExample(null);
      if (!dialog.open) {
        dialog.showModal();
      }
      window.requestAnimationFrame(() => {
        translationRef.current?.focus();
      });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  // Show AI ghost-placeholder example ~1.1s after user enters a translation
  useEffect(() => {
    const trimmedTr = translation.trim();
    if (!isOpen || !trimmedTr || example.trim().length > 0) {
      setGhostExample(null);
      return;
    }

    const timer = window.setTimeout(() => {
      setGhostExample(buildCustomExampleSuggestion(word, trimmedTr));
    }, 1100);

    return () => window.clearTimeout(timer);
  }, [isOpen, word, translation, example]);

  const handleConfirmGhost = () => {
    if (!ghostExample) return;
    setExample(ghostExample);
    setGhostExample(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedTr = translation.trim();
    if (!trimmedTr) return;

    onAdd({
      translation: trimmedTr,
      example: example.trim(),
    });
    onClose();
  };

  const canSubmit = translation.trim().length > 0;

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <form className={styles.sheet} onSubmit={handleSubmit} noValidate>
        <div className={styles.handle} aria-hidden="true" />

        <div className={styles.topRow}>
          <h2 className={styles.title}>{t('addWord.customSheet.title')}</h2>
          <button
            type="button"
            className={styles.closeButton}
            aria-label={t('addWord.customSheet.closeAria')}
            onClick={onClose}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M5 5L15 15M15 5L5 15"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <label className={styles.field}>
          <span className={styles.label}>
            {t('addWord.customSheet.translationLabel')}
          </span>
          <input
            ref={translationRef}
            type="text"
            value={translation}
            placeholder={t('addWord.customSheet.translationPlaceholder')}
            className={styles.input}
            onChange={(event) => setTranslation(event.target.value)}
          />
        </label>

        <label className={styles.field}>
          <span className={styles.labelRow}>
            <span className={styles.label}>
              {t('addWord.customSheet.exampleLabel')}
            </span>
            <span className={styles.optional}>
              {t('addWord.customSheet.exampleOptional')}
            </span>
          </span>

          <div className={styles.textareaWrapper}>
            <textarea
              rows={3}
              lang={targetLanguageCode}
              value={example}
              placeholder={
                ghostExample ?? t('addWord.customSheet.examplePlaceholder')
              }
              className={styles.textarea}
              onChange={(event) => {
                setExample(event.target.value);
                if (ghostExample) {
                  setGhostExample(null);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === 'Tab' && ghostExample && !example) {
                  event.preventDefault();
                  handleConfirmGhost();
                }
              }}
            />

            {ghostExample && !example && (
              <button
                type="button"
                className={styles.confirmGhostButton}
                onClick={handleConfirmGhost}
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 14 14"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 7.3L5.7 10L11 4.2"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                {t('addWord.customSheet.confirmGhostButton')}
              </button>
            )}
          </div>
        </label>

        <button
          type="submit"
          disabled={!canSubmit}
          className={styles.submitButton}
        >
          {t('addWord.customSheet.addToListButton')}
        </button>
      </form>
    </dialog>
  );
}
