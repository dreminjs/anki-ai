import { useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { chevronDownIcon } from '../../../../shared/ui';
import type { WordBreakdown, WordCollocation } from '../../models/words.interface';
import openLookupIcon from './open-lookup.svg';
import sparkIcon from './spark.svg';
import styles from './WordBreakdownCard.module.css';

export interface WordBreakdownCardProps {
  breakdown: WordBreakdown;
  targetLanguageCode?: string;
  onSelectCollocation?: (collocation: WordCollocation) => void;
  onLookupCollocation?: (phrase: string) => void;
}

export function WordBreakdownCard({
  breakdown,
  targetLanguageCode = 'en',
  onSelectCollocation,
  onLookupCollocation,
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
          <img
            src={sparkIcon}
            alt=""
            width={15}
            height={15}
            aria-hidden="true"
            className={styles.sparkIcon}
          />
          <span className={styles.title}>{t('addWord.breakdown.title')}</span>
          {!isExpanded && (
            <span className={styles.collapsedHint}>· {collapsedSummary}</span>
          )}
        </span>

        <img
          src={chevronDownIcon}
          alt=""
          width={16}
          height={16}
          aria-hidden="true"
          className={clsx(styles.chevron, isExpanded && styles.chevronOpen)}
        />
      </button>

      {isExpanded && (
        <div className={styles.body}>
          <p className={styles.coreIdea} lang={targetLanguageCode}>
            {breakdown.coreIdea}
          </p>

          {breakdown.collocations.length > 0 && (
            <div className={styles.collocationsBlock}>
              <span className={styles.subLabel}>
                {t('addWord.breakdown.collocationsLabel')}
              </span>
              <div className={styles.collocationsList}>
                {breakdown.collocations.map((item) => {
                  const lookupLabel = t(
                    'addWord.breakdown.lookupCollocationAria',
                    { phrase: item.phrase },
                  );
                  return (
                    <div key={item.phrase} className={styles.collocationGroup}>
                      <button
                        type="button"
                        className={styles.collocationChip}
                        onClick={() => onSelectCollocation?.(item)}
                      >
                        <span
                          className={styles.collocationPhrase}
                          lang={targetLanguageCode}
                        >
                          {item.phrase}
                        </span>
                        <span className={styles.collocationTranslation}>
                          {item.translation}
                        </span>
                      </button>

                      {onLookupCollocation && (
                        <button
                          type="button"
                          className={styles.collocationLookupButton}
                          aria-label={lookupLabel}
                          title={lookupLabel}
                          onClick={() => onLookupCollocation(item.phrase)}
                        >
                          <img
                            src={openLookupIcon}
                            alt=""
                            width={13}
                            height={13}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {breakdown.usageNote && (
            <p className={styles.usageNote} lang={targetLanguageCode}>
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
