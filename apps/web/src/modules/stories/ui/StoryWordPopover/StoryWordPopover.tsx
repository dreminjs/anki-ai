import { useTranslation } from 'react-i18next';
import { getVocabImageUrlByWord, SpeakButton } from '../../../words';
import type { SelectedStoryWord } from '../../hooks/use-story-word-selection';
import closeIcon from './close.svg';
import styles from './StoryWordPopover.module.css';

export interface StoryWordPopoverProps {
  selected: SelectedStoryWord;
  languageCode: string;
  isLoadingTranslation?: boolean;
  isSaved: boolean;
  isSaving: boolean;
  onSave: () => void;
  onLookupExternally: () => void;
  onClose: () => void;
}

export function StoryWordPopover({
  selected,
  languageCode,
  isLoadingTranslation = false,
  isSaved,
  isSaving,
  onSave,
  onLookupExternally,
  onClose,
}: StoryWordPopoverProps) {
  const { t } = useTranslation('stories');
  const { t: tWords } = useTranslation('words');
  const { entry, displayWord, frequency } = selected;
  const imageUrl =
    getVocabImageUrlByWord(entry?.lemma ?? '') ??
    getVocabImageUrlByWord(displayWord);
  const frequencyLabel = frequency
    ? tWords(
        `addWord.frequency.${frequency}` as 'addWord.frequency.EVERYDAY',
      )
    : null;

  return (
    <aside className={styles.overlay} role="dialog" aria-label={displayWord}>
      <div className={styles.card}>
        <div className={styles.topRow}>
          <div className={styles.wordBlock}>
            <span className={styles.word} lang={languageCode}>
              {entry?.word ?? displayWord}
            </span>
            {entry?.partOfSpeech && (
              <span className={styles.pos}>
                {entry.partOfSpeech.toLowerCase()}
              </span>
            )}
            {frequencyLabel && (
              <span className={styles.frequencyPill}>{frequencyLabel}</span>
            )}
          </div>

          <div className={styles.topActions}>
            <SpeakButton
              text={entry?.word ?? displayWord}
              languageCode={languageCode}
              ariaLabel={t('reader.listenWord')}
              size="sm"
            />
            <button
              type="button"
              className={styles.closeButton}
              aria-label={t('reader.closePopoverAria')}
              onClick={onClose}
            >
              <img src={closeIcon} alt="" width={16} height={16} aria-hidden="true" />
            </button>
          </div>
        </div>

        {imageUrl && (
          <div className={styles.thumbWrap}>
            <img
              src={imageUrl}
              alt={entry?.word ?? displayWord}
              className={styles.thumbImage}
            />
          </div>
        )}

        {isLoadingTranslation && !entry ? (
          <div className={styles.loadingState} aria-busy="true">
            <div className={styles.loadingBarShort} />
            <div className={styles.loadingBarLong} />
          </div>
        ) : entry ? (
          <>
            <p className={styles.translation}>{entry.translation}</p>

            {entry.explanation && (
              <p className={styles.explanation} lang={languageCode}>
                {entry.explanation}
              </p>
            )}

            {entry.example && (
              <div className={styles.exampleRow}>
                <p className={styles.example} lang={languageCode}>
                  “{entry.example}”
                </p>
                <SpeakButton
                  text={entry.example}
                  languageCode={languageCode}
                  ariaLabel={t('reader.listenExample')}
                  size="sm"
                />
              </div>
            )}

            <div className={styles.actionsRow}>
              <button
                type="button"
                className={isSaved ? styles.savedButton : styles.saveButton}
                disabled={isSaved || isSaving}
                onClick={onSave}
              >
                {isSaving
                  ? t('reader.saving')
                  : isSaved
                    ? t('reader.addedToVocabulary')
                    : t('reader.addToVocabulary')}
              </button>

              <button
                type="button"
                className={styles.detailsLink}
                onClick={onLookupExternally}
              >
                {t('reader.openInAddWord')}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className={styles.explanation}>{t('reader.noGlossaryHint')}</p>
            <button
              type="button"
              className={styles.saveButton}
              onClick={onLookupExternally}
            >
              {t('reader.openInAddWord')}
            </button>
          </>
        )}
      </div>
    </aside>
  );
}
