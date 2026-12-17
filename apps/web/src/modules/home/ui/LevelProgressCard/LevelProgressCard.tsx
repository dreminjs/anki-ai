import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { pluralizeRu } from '../../helpers/pluralize-ru';
import type { LevelProgressSummary } from '../../models/home.interface';
import styles from './LevelProgressCard.module.css';

export interface LevelProgressCardProps {
  summary: LevelProgressSummary;
  analyticsHref?: string;
  isSampleData?: boolean;
}

function formatTotalWords(count: number, locale: string): string {
  if (locale.startsWith('ru')) {
    return `${count} ${pluralizeRu(count, ['слово', 'слова', 'слов'])}`;
  }
  if (locale.startsWith('de')) {
    return `${count} ${count === 1 ? 'Wort' : 'Wörter'}`;
  }
  return `${count} ${count === 1 ? 'word' : 'words'}`;
}

function formatStreakDays(count: number, locale: string): string {
  if (locale.startsWith('ru')) {
    return `${count} ${pluralizeRu(count, ['день', 'дня', 'дней'])}`;
  }
  if (locale.startsWith('de')) {
    return `${count} ${count === 1 ? 'Tag' : 'Tage'}`;
  }
  return `${count} ${count === 1 ? 'day' : 'days'}`;
}

export function LevelProgressCard({
  summary,
  analyticsHref = '/analytics',
  isSampleData = false,
}: LevelProgressCardProps) {
  const { t, i18n } = useTranslation('home');
  const clampedPercent = Math.min(100, Math.max(0, summary.progressPercent));
  const locale = i18n.language || 'ru';

  return (
    <Link
      to={analyticsHref}
      className={styles.card}
      data-sample={isSampleData ? 'true' : undefined}
      aria-label={t('progress.analyticsAriaLabel', {
        from: summary.currentLevel,
        to: summary.targetLevel,
        percent: clampedPercent,
      })}
    >
      <div className={styles.topRow}>
        <span className={styles.levelHeading}>
          {summary.currentLevel}
          <span className={styles.levelArrow} aria-hidden="true">
            →
          </span>
          {summary.targetLevel}
        </span>

        <span className={styles.analyticsHint}>
          {t('progress.analyticsLink')}
          <svg
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={styles.chevronIcon}
          >
            <path
              d="M6 3.5L10.5 8L6 12.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </span>
      </div>

      <div className={styles.metricsRow}>
        <span className={styles.totalWords}>
          {formatTotalWords(summary.totalWords, locale)}
        </span>

        <span className={styles.weeklyBadge}>
          {t('progress.weeklyAdded', { count: summary.weeklyAddedWords })}
        </span>

        <span className={styles.streakBadge}>
          <svg
            width="13"
            height="13"
            viewBox="0 0 16 16"
            fill="none"
            aria-hidden="true"
            className={styles.flameIcon}
          >
            <path
              d="M8.5 1.75C8.5 1.75 12.75 4.8 12.75 9.1C12.75 11.95 10.55 14.25 7.95 14.25C5.3 14.25 3.25 12.05 3.25 9.35C3.25 7.75 4.05 6.2 5.05 5.2C5.05 6.45 5.75 7.2 6.55 7.2C6.35 5.1 7.25 3.15 8.5 1.75Z"
              fill="currentColor"
            />
          </svg>
          {formatStreakDays(summary.streakDays, locale)}
        </span>
      </div>

      <div className={styles.progressRow}>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label={t('progress.progressAriaLabel', {
            to: summary.targetLevel,
          })}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clampedPercent}
        >
          <div
            className={styles.progressFill}
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
        <span className={styles.percentValue}>{clampedPercent}%</span>
      </div>
    </Link>
  );
}
