import clsx from 'clsx';
import { useMemo } from 'react';
import { tokenizeParagraph } from '../../helpers/tokenize-paragraph';
import styles from './StoryParagraph.module.css';

export interface StoryParagraphProps {
  text: string;
  languageCode: string;
  unknownWords: Set<string>;
  vocabWords: Set<string>;
  selectedWord: string | null;
  onSelectWord: (normalizedWord: string, displayWord: string) => void;
}

export function StoryParagraph({
  text,
  languageCode,
  unknownWords,
  vocabWords,
  selectedWord,
  onSelectWord,
}: StoryParagraphProps) {
  const tokens = useMemo(
    () => tokenizeParagraph(text, unknownWords, vocabWords),
    [text, unknownWords, vocabWords],
  );

  return (
    <p className={styles.paragraph} lang={languageCode}>
      {tokens.map((token, index) => {
        if (!token.normalizedWord) {
          return <span key={index}>{token.text}</span>;
        }

        const isSelected = selectedWord === token.normalizedWord;
        const normalized = token.normalizedWord;

        return (
          <button
            key={index}
            type="button"
            className={clsx(
              styles.word,
              token.isInVocabulary
                ? styles.wordInVocab
                : token.isUnknown && styles.wordUnknown,
              isSelected && styles.wordSelected,
            )}
            onClick={() => onSelectWord(normalized, token.text)}
          >
            {token.text}
          </button>
        );
      })}
    </p>
  );
}
