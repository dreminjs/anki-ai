import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { chevronRightIcon } from '../../../../shared/ui';
import { formatDueCountLabel } from '../../helpers/format-due-count-label';
import { formatStreakDays } from '../../helpers/format-streak-days';
import type { LevelProgressSummary } from '../../models/home.interface';
import flameIcon from './flame.svg';
import styles from './LevelProgressCard.module.css';

export interface LevelProgressCardProps {
  summary: LevelProgressSummary;
  analyticsHref?: string;
  isSampleData?: boolean;
}

export function LevelProgressCard({
  summary,
  analyticsHref = '/analytics',
  isSampleData = false,
}: LevelProgressCardProps) {
  const { t, i18n } = useTranslation('home');
  const clampedPercent = Math.min(100, Math.max(0, summary.progressPercent));
  const locale = i18n.language || 'ru';
  const isCalibrating =
    summary.isCalibrating ?? summary.levelConfidence === 'UNVERIFIED';

  return (
    <Link
      to={analyticsHref}
      className={styles.card}
      data-sample={isSampleData ? 'true' : undefined}
      aria-label={
        isCalibrating
          ? t('progress.calibratingAriaLabel')
          : t('progress.analyticsAriaLabel', {
              from: summary.currentLevel,
              to: summary.targetLevel,
              percent: clampedPercent,
            })
      }
    >
      <div className={styles.topRow}>
        <span className={styles.levelGroup}>
          {isCalibrating ? (
            <span className={styles.calibratingHeading}>
              {t('progress.calibratingTitle')}
            </span>
          ) : (
            <>
              <span className={styles.levelHeading}>
                {summary.currentLevel}
                <span className={styles.levelArrow} aria-hidden="true">
                  →
                </span>
                {summary.targetLevel}
              </span>
              {summary.levelConfidence === 'PROVISIONAL' && (
                <span className={styles.confidenceNote}>
                  {t('progress.provisionalNote')}
                </span>
              )}
            </>
          )}
        </span>

        <span className={styles.analyticsHint}>
          {t('progress.analyticsLink')}
          <img
            src={chevronRightIcon}
            alt=""
            width={14}
            height={14}
            className={styles.chevronIcon}
          />
        </span>
      </div>

      <div className={styles.metricsRow}>
        <span className={styles.totalWords}>
          {formatDueCountLabel(summary.totalWords, locale)}
        </span>

        <span className={styles.weeklyBadge}>
          {t('progress.weeklyAdded', { count: summary.weeklyAddedWords })}
        </span>

        <span className={styles.streakBadge}>
          <img
            src={flameIcon}
            alt=""
            width={13}
            height={13}
            className={styles.flameIcon}
          />
          {formatStreakDays(summary.streakDays, locale)}
        </span>
      </div>

      {!isCalibrating && (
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
      )}
    </Link>
  );
}
