import clsx from 'clsx';
import { MeaningCardHeader } from './MeaningCardHeader';
import { MeaningCustomNote } from './MeaningCustomNote';
import { MeaningExampleRow } from './MeaningExampleRow';
import styles from './MeaningOptionCard.module.css';

export interface MeaningOptionCardProps {
  word: string;
  targetLanguageCode?: string;
  direction?: 'TARGET_TO_NATIVE' | 'NATIVE_TO_TARGET' | null;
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

export function MeaningOptionCard({
  word,
  targetLanguageCode = 'en',
  direction = null,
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
  return (
    <article
      className={clsx(styles.card, isSelected && styles.cardSelected)}
    >
      <div className={styles.cardContent}>
        <MeaningCardHeader
          word={word}
          targetLanguageCode={targetLanguageCode}
          direction={direction}
          translation={translation}
          partOfSpeech={partOfSpeech}
          cefrLevel={cefrLevel}
          isSelected={isSelected}
          isCustomMeaning={isCustomMeaning}
          onToggle={onToggle}
        />

        {explanation && (
          <p className={styles.explanation} lang={targetLanguageCode}>
            {explanation}
          </p>
        )}

        {example && (
          <MeaningExampleRow
            sentence={example}
            targetWord={word}
            targetLanguageCode={targetLanguageCode}
          />
        )}
      </div>

      {isSelected && onSaveCustomExample && (
        <MeaningCustomNote
          targetLanguageCode={targetLanguageCode}
          customExample={customExample}
          onSave={onSaveCustomExample}
        />
      )}
    </article>
  );
}
