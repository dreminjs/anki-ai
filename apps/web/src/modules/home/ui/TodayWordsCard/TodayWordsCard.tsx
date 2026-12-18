import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { pluralizeRu } from '../../helpers/pluralize-ru';
import { useTodayWordsSession } from '../../hooks/use-today-words-session';
import type { TodayWordsSession } from '../../models/home.interface';
import styles from './TodayWordsCard.module.css';

export interface TodayWordsCardProps {
  session: TodayWordsSession;
  onStartStudy?: () => void;
  onRepeatMore?: () => void;
  onAddWord?: () => void;
}

const MAX_VISIBLE_WORD_CARDS = 3;

function formatDueCountLabel(count: number, locale: string): string {
  if (locale.startsWith('ru')) {
    return `${count} ${pluralizeRu(count, ['слово', 'слова', 'слов'])}`;
  }
  if (locale.startsWith('de')) {
    return `${count} ${count === 1 ? 'Wort' : 'Wörter'}`;
  }
  return `${count} ${count === 1 ? 'word' : 'words'}`;
}

export function TodayWordsCard({
  session,
  onStartStudy,
  onRepeatMore,
  onAddWord,
}: TodayWordsCardProps) {
  const { t, i18n } = useTranslation('home');
  const { effectiveSession, startStudy, repeatMore, addWord } =
    useTodayWordsSession(session);

  const locale = i18n.language || 'ru';
  const isCompleted = effectiveSession.status === 'completed';

  const visibleWords = effectiveSession.previewWords.slice(
    0,
    MAX_VISIBLE_WORD_CARDS,
  );
  const totalDue = effectiveSession.reviewCount + effectiveSession.newCount;
  const remainingWordsCount = Math.max(0, totalDue - visibleWords.length);

  if (isCompleted) {
    return (
      <section
        className={clsx(styles.card, styles.cardCompleted)}
        aria-label={t('words.eyebrow')}
      >
        <div className={styles.eyebrowRow}>
          <span className={styles.eyebrowLeft}>
            <span className={styles.checkCircle} aria-hidden="true">
              <svg width="11" height="11" viewBox="0 0 14 14" fill="none">
                <path
                  d="M3 7.3L5.7 10L11 4.2"
                  stroke="currentColor"
                  strokeWidth="2.1"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </span>
            <span className={styles.eyebrowText}>{t('words.eyebrow')}</span>
          </span>
        </div>

        <div className={styles.headingGroup}>
          <h2 className={styles.heroTitle}>{t('words.titleCompleted')}</h2>
          <p className={styles.subtitle}>
            {t('words.subtitleCompleted', {
              recalled: effectiveSession.recalledCount,
              total: effectiveSession.totalTodayCount,
            })}
          </p>
        </div>

        <div className={styles.actionsStack}>
          <button
            type="button"
            className={styles.secondaryWhiteButton}
            onClick={onRepeatMore ?? repeatMore}
          >
            {t('words.repeatMoreCta')}
          </button>

          <button
            type="button"
            className={styles.secondaryWhiteButton}
            onClick={onAddWord ?? addWord}
          >
            {t('words.addWordCta')}
          </button>
        </div>
      </section>
    );
  }

  const dueLabel = formatDueCountLabel(totalDue, locale);
  const waitingHeadingKey =
    totalDue % 10 === 1 && totalDue % 100 !== 11
      ? 'words.waitingHeadingSingular'
      : 'words.waitingHeading';

  return (
    <section
      className={clsx(styles.card, styles.cardHeroPending)}
      aria-label={t('words.eyebrow')}
    >
      <div className={styles.eyebrowRow}>
        <span className={styles.eyebrowLeft}>
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={styles.eyebrowIcon}
          >
            <rect
              x="2.5"
              y="3.5"
              width="8"
              height="10.5"
              rx="1.8"
              stroke="currentColor"
              strokeWidth="1.45"
            />
            <path
              d="M6 2.2H11.8C12.7 2.2 13.4 2.9 13.4 3.8V12"
              stroke="currentColor"
              strokeWidth="1.45"
              strokeLinecap="round"
            />
          </svg>
          <span className={styles.eyebrowText}>{t('words.eyebrow')}</span>
        </span>

        <span className={styles.durationMeta}>
          {t('words.durationEstimate', {
            minutes: effectiveSession.estimatedMinutes,
          })}
        </span>
      </div>

      <div className={styles.headingGroup}>
        <h2 className={styles.heroTitle}>
          {t(waitingHeadingKey, { label: dueLabel })}
        </h2>
        <p className={styles.subtitle}>
          {t('words.subtitlePending', {
            review: effectiveSession.reviewCount,
            newCount: effectiveSession.newCount,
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
          onClick={onStartStudy ?? startStudy}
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
          {t('words.startCta')}
        </button>

        <button
          type="button"
          className={styles.secondaryWhiteButton}
          onClick={onAddWord ?? addWord}
        >
          {t('words.addWordCta')}
        </button>
      </div>
    </section>
  );
}
