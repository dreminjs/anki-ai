import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { TodayWordsSession } from '../../models/home.interface';
import styles from './TodayWordsCard.module.css';

export interface TodayWordsCardProps {
  session: TodayWordsSession;
  onStartStudy?: () => void;
  onRepeatMore?: () => void;
  onAddWord?: () => void;
}

const MAX_VISIBLE_WORD_CARDS = 3;

export function TodayWordsCard({
  session,
  onStartStudy,
  onRepeatMore,
  onAddWord,
}: TodayWordsCardProps) {
  const { t } = useTranslation('home');
  const isCompleted = session.status === 'completed';

  const visibleWords = session.previewWords.slice(0, MAX_VISIBLE_WORD_CARDS);
  const totalDue = session.reviewCount + session.newCount;
  const remainingWordsCount = Math.max(0, totalDue - visibleWords.length);

  if (isCompleted) {
    return (
      <section
        className={styles.card}
        aria-label={t('words.badgeCompleted')}
      >
        <div className={styles.completedBadgeRow}>
          <span className={styles.checkCircle} aria-hidden="true">
            <svg width="12" height="12" viewBox="0 0 14 14" fill="none">
              <path
                d="M3 7.3L5.7 10L11 4.2"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className={styles.completedBadgeText}>
            {t('words.badgeCompleted')}
          </span>
        </div>

        <div className={styles.headingGroup}>
          <h2 className={styles.completedTitle}>{t('words.titleCompleted')}</h2>
          <p className={styles.subtitle}>
            {t('words.subtitleCompleted', {
              recalled: session.recalledCount,
              total: session.totalTodayCount,
            })}
          </p>
        </div>

        <div className={styles.actionsStack}>
          <button
            type="button"
            className={styles.outlinedActionButton}
            onClick={onRepeatMore}
          >
            {t('words.repeatMoreCta')}
          </button>

          <button
            type="button"
            className={styles.quietAddButton}
            onClick={onAddWord}
          >
            {t('words.addWordCta')}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section
      className={clsx(styles.card, styles.cardStacked)}
      aria-label={t('words.titlePending')}
    >
      <div className={styles.headingGroup}>
        <div className={styles.pendingTitleRow}>
          <svg
            width="20"
            height="20"
            viewBox="0 0 22 22"
            fill="none"
            aria-hidden="true"
            className={styles.deckIcon}
          >
            <rect
              x="3.5"
              y="5.5"
              width="11"
              height="14"
              rx="2.4"
              transform="rotate(-10 3.5 5.5)"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <rect
              x="8"
              y="3.5"
              width="11"
              height="14"
              rx="2.4"
              fill="var(--color-primary)"
              stroke="var(--color-primary)"
              strokeWidth="1.4"
            />
          </svg>
          <h2 className={styles.pendingTitle}>{t('words.titlePending')}</h2>
        </div>

        <p className={styles.subtitle}>
          {t('words.subtitlePending', {
            review: session.reviewCount,
            newCount: session.newCount,
          })}
        </p>
      </div>

      <ul className={styles.previewWordsList} lang="en">
        {visibleWords.map((word) => (
          <li key={word} className={styles.wordMiniCard}>
            {word}
          </li>
        ))}
        {remainingWordsCount > 0 && (
          <li className={clsx(styles.wordMiniCard, styles.wordMiniCardMore)}>
            +{remainingWordsCount}
          </li>
        )}
      </ul>

      <div className={styles.actionsStack}>
        <button
          type="button"
          className={styles.primaryStudyButton}
          onClick={onStartStudy}
        >
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
          >
            <path d="M2.5 1.8L10 6L2.5 10.2V1.8Z" fill="currentColor" />
          </svg>
          {t('words.startCta', { minutes: session.estimatedMinutes })}
        </button>

        <button
          type="button"
          className={styles.quietAddButton}
          onClick={onAddWord}
        >
          {t('words.addWordCta')}
        </button>
      </div>
    </section>
  );
}
