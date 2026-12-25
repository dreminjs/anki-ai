import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { chevronRightIcon } from '../../../../shared/ui';
import { formatDueCountLabel } from '../../helpers/format-due-count-label';
import { formatStreakDays } from '../../helpers/format-streak-days';
import type { LevelProgressSummary } from '../../models/home.interface';
import arrowRightLongIcon from './arrow-right-long.svg';
import flameIcon from './flame.svg';
import styles from './LevelProgressCard.module.css';

export interface LevelProgressCardProps {
  summary: LevelProgressSummary;
  analyticsHref?: string;
}

export function LevelProgressCard({
  summary,
  analyticsHref = '/analytics',
}: LevelProgressCardProps) {
  const { t, i18n } = useTranslation('home');
  const clampedPercent = Math.min(100, Math.max(0, summary.progressPercent));
  const locale = i18n.language || 'ru';
  const isCalibrating =
    summary.isCalibrating ?? summary.levelConfidence === 'UNVERIFIED';
  const displayedPercent = isCalibrating
    ? Math.min(100, Math.max(0, summary.calibrationPercent ?? 0))
    : clampedPercent;

  return (
    <Link
      to={analyticsHref}
      className={styles.card}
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
                <img
                  src={arrowRightLongIcon}
                  alt=""
                  width={26}
                  height={11}
                  aria-hidden="true"
                  className={styles.levelArrow}
                />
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

      <div className={styles.progressRow}>
        <div
          className={styles.progressTrack}
          role="progressbar"
          aria-label={
            isCalibrating
              ? t('progress.calibratingProgressAriaLabel')
              : t('progress.progressAriaLabel', {
                  to: summary.targetLevel,
                })
          }
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={displayedPercent}
        >
          <div
            className={styles.progressFill}
            style={{ width: `${displayedPercent}%` }}
          />
        </div>
        <span className={styles.percentValue}>{displayedPercent}%</span>
      </div>
    </Link>
  );
}
