import clsx from 'clsx';
import styles from './TodayWordsCard.module.css';

export interface PreviewWordsListProps {
  words: string[];
  remainingCount: number;
}

export function PreviewWordsList({
  words,
  remainingCount,
}: PreviewWordsListProps) {
  return (
    <ul className={styles.previewWordsList} lang="en">
      {words.map((word) => (
        <li key={word} className={styles.wordMiniCard}>
          {word}
        </li>
      ))}
      {remainingCount > 0 && (
        <li className={clsx(styles.wordMiniCard, styles.wordMiniCardMore)}>
          +{remainingCount}
        </li>
      )}
    </ul>
  );
}
