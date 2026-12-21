import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import { SpeakButton } from '../SpeakButton';
import styles from './MeaningOptionCard.module.css';

export interface MeaningExampleRowProps {
  sentence: string;
  targetWord: string;
  targetLanguageCode: string;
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

export function MeaningExampleRow({
  sentence,
  targetWord,
  targetLanguageCode,
}: MeaningExampleRowProps) {
  const { t } = useTranslation('words');

  return (
    <div className={styles.exampleRow}>
      <p className={styles.exampleText} lang={targetLanguageCode}>
        {renderHighlightedExample(sentence, targetWord)}
      </p>
      <SpeakButton
        text={sentence}
        languageCode={targetLanguageCode}
        ariaLabel={t('addWord.meaning.listenExample')}
        size="sm"
      />
    </div>
  );
}
