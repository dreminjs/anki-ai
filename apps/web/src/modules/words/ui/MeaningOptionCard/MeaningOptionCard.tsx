import { Fragment, useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import styles from './MeaningOptionCard.module.css';

export interface MeaningOptionCardProps {
  word: string;
  targetLanguageCode?: string;
  translation: string;
  partOfSpeech?: string;
  cefrLevel?: string;
  explanation?: string;
  example?: string;
  customExample?: string;
  isSelected: boolean;
  isCustomMeaning?: boolean;
  onToggle: () => void;
  onSaveCustomExample?: (nextExample: string) => void;
}

function renderHighlightedExample(sentence: string, targetWord: string) {
  const cleanWord = targetWord.trim();
  if (!cleanWord) return sentence;

  const escaped = cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped}\\w*)`, 'gi');
  const parts = sentence.split(regex);

  return parts.map((part, idx) =>
    idx % 2 === 1 ? (
      <span key={`${part}-${idx}`} className={styles.highlightWord}>
        {part}
      </span>
    ) : (
      <Fragment key={`${part}-${idx}`}>{part}</Fragment>
    ),
  );
}

export function MeaningOptionCard({
  word,
  targetLanguageCode = 'en',
  translation,
  partOfSpeech,
  cefrLevel,
  explanation,
  example,
  customExample,
  isSelected,
  isCustomMeaning = false,
  onToggle,
  onSaveCustomExample,
}: MeaningOptionCardProps) {
  const { t } = useTranslation('words');
  const [isEditingExample, setIsEditingExample] = useState(false);
  const [exampleDraft, setExampleDraft] = useState(customExample ?? '');

  const metaParts = [partOfSpeech, cefrLevel].filter(Boolean);

  const handleSaveNote = () => {
    onSaveCustomExample?.(exampleDraft.trim());
    setIsEditingExample(false);
  };

  return (
    <article
      className={clsx(styles.card, isSelected && styles.cardSelected)}
    >
      <button
        type="button"
        className={styles.selectButton}
        aria-pressed={isSelected}
        onClick={onToggle}
      >
        <div className={styles.headerRow}>
          <div className={styles.titleBlock}>
            <span className={styles.translation}>{translation}</span>
            <div className={styles.metaRow}>
              {isCustomMeaning ? (
                <span className={styles.metaBadge}>
                  {t('addWord.meaning.customBadge')}
                </span>
              ) : (
                metaParts.length > 0 && (
                  <span className={styles.metaBadge}>
                    {metaParts.join(' · ')}
                  </span>
                )
              )}
            </div>
          </div>

          <span
            className={clsx(
              styles.checkbox,
              isSelected && styles.checkboxChecked,
            )}
            aria-hidden="true"
          >
            {isSelected && (
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path
                  d="M3 7.2L5.7 10L11 4.2"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
        </div>

        {explanation && <p className={styles.explanation}>{explanation}</p>}

        {example && (
          <p className={styles.exampleText} lang={targetLanguageCode}>
            {renderHighlightedExample(example, word)}
          </p>
        )}
      </button>

      {isSelected && onSaveCustomExample && (
        <div className={styles.noteArea}>
          {isEditingExample ? (
            <div className={styles.noteEditor}>
              <textarea
                rows={2}
                lang={targetLanguageCode}
                value={exampleDraft}
                placeholder={t('addWord.meaning.customExamplePlaceholder')}
                className={styles.noteTextarea}
                onChange={(event) => setExampleDraft(event.target.value)}
              />
              <button
                type="button"
                className={styles.noteSaveButton}
                onClick={handleSaveNote}
              >
                {t('addWord.meaning.customExampleSave')}
              </button>
            </div>
          ) : customExample ? (
            <button
              type="button"
              className={styles.userNoteBox}
              aria-label={t('addWord.meaning.editCustomExampleAria')}
              onClick={() => {
                setExampleDraft(customExample);
                setIsEditingExample(true);
              }}
            >
              <span className={styles.userNoteText} lang={targetLanguageCode}>
                {customExample}
              </span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className={styles.editIcon}
              >
                <path
                  d="M11.5 2.5L13.5 4.5L5.2 12.8L2.5 13.5L3.2 10.8L11.5 2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          ) : (
            <button
              type="button"
              className={styles.addNoteChip}
              onClick={() => {
                setExampleDraft('');
                setIsEditingExample(true);
              }}
            >
              {t('addWord.meaning.addCustomExample')}
            </button>
          )}
        </div>
      )}
    </article>
  );
}
