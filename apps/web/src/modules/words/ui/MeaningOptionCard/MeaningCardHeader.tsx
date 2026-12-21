import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { SpeakButton } from '../SpeakButton';
import checkIcon from './check.svg';
import styles from './MeaningOptionCard.module.css';

export interface MeaningCardHeaderProps {
  word: string;
  targetLanguageCode: string;
  translation: string;
  partOfSpeech?: string;
  cefrLevel?: string;
  isSelected: boolean;
  isCustomMeaning: boolean;
  onToggle: () => void;
}

export function MeaningCardHeader({
  word,
  targetLanguageCode,
  translation,
  partOfSpeech,
  cefrLevel,
  isSelected,
  isCustomMeaning,
  onToggle,
}: MeaningCardHeaderProps) {
  const { t } = useTranslation('words');
  const metaParts = [partOfSpeech, cefrLevel].filter(Boolean);

  return (
    <div className={styles.headerRow}>
      <button
        type="button"
        className={styles.selectButton}
        aria-pressed={isSelected}
        onClick={onToggle}
      >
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
      </button>

      <div className={styles.headerActions}>
        <SpeakButton
          text={word}
          languageCode={targetLanguageCode}
          ariaLabel={t('addWord.meaning.listenWord')}
          size="sm"
        />

        <button
          type="button"
          className={clsx(
            styles.checkbox,
            isSelected && styles.checkboxChecked,
          )}
          aria-label={translation}
          aria-pressed={isSelected}
          onClick={onToggle}
        >
          {isSelected && (
            <img
              src={checkIcon}
              alt=""
              width={13}
              height={13}
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    </div>
  );
}
