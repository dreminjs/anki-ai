import { useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { WordBreakdown, WordCollocation } from '../../models/words.interface';
import styles from './WordBreakdownCard.module.css';

export interface WordBreakdownCardProps {
  breakdown: WordBreakdown;
  onSelectCollocation?: (collocation: WordCollocation) => void;
}

export function WordBreakdownCard({
  breakdown,
  onSelectCollocation,
}: WordBreakdownCardProps) {
  const { t } = useTranslation('words');
  const [isExpanded, setIsExpanded] = useState(false);

  const collocationsCount = breakdown.collocations.length;
  const collapsedSummary =
    collocationsCount > 0
      ? t('addWord.breakdown.collapsedSummary', { count: collocationsCount })
      : t('addWord.breakdown.collapsedSummaryCoreOnly');

  return (
    <section className={styles.card} aria-label={t('addWord.breakdown.title')}>
      <button
        type="button"
        className={styles.toggleRow}
        aria-expanded={isExpanded}
        onClick={() => setIsExpanded((prev) => !prev)}
      >
        <span className={styles.headerLeft}>
          <svg
            width="15"
            height="15"
            viewBox="0 0 18 18"
            fill="none"
            aria-hidden="true"
            className={styles.sparkIcon}
          >
            <path
              d="M9 2L10.7 7.3L16 9L10.7 10.7L9 16L7.3 10.7L2 9L7.3 7.3L9 2Z"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />
          </svg>
          <span className={styles.title}>{t('addWord.breakdown.title')}</span>
          {!isExpanded && (
            <span className={styles.collapsedHint}>· {collapsedSummary}</span>
          )}
        </span>

        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={clsx(styles.chevron, isExpanded && styles.chevronOpen)}
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isExpanded && (
        <div className={styles.body}>
          <p className={styles.coreIdea}>{breakdown.coreIdea}</p>

          {breakdown.collocations.length > 0 && (
            <div className={styles.collocationsBlock}>
              <span className={styles.subLabel}>
                {t('addWord.breakdown.collocationsLabel')}
              </span>
              <div className={styles.collocationsList}>
                {breakdown.collocations.map((item) => (
                  <button
                    key={item.phrase}
                    type="button"
                    className={styles.collocationChip}
                    onClick={() => onSelectCollocation?.(item)}
                  >
                    <span className={styles.collocationPhrase} lang="en">
                      {item.phrase}
                    </span>
                    <span className={styles.collocationTranslation}>
                      {item.translation}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {breakdown.usageNote && (
            <p className={styles.usageNote}>
              <span className={styles.usageLabel}>
                {t('addWord.breakdown.usageNoteLabel')}:{' '}
              </span>
              {breakdown.usageNote}
            </p>
          )}
        </div>
      )}
    </section>
  );
}
