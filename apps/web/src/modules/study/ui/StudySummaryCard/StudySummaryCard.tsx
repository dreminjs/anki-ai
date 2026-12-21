import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../../../home';
import { formatAnswerSeconds } from '../../helpers/grade-preview';
import type { StudySessionStats } from '../../models/study.interface';
import styles from './StudySummaryCard.module.css';

export interface StudySummaryCardProps {
  stats: StudySessionStats;
  onGoHome: () => void;
  onStudyMore: () => void;
}

export function StudySummaryCard({
  stats,
  onGoHome,
  onStudyMore,
}: StudySummaryCardProps) {
  const { t } = useTranslation('study');

  return (
    <section className={styles.card}>
      <GhostMascot size={78} />

      <div className={styles.heading}>
        <h1 className={styles.title}>{t('summary.title')}</h1>
        <p className={styles.subtitle}>
          {t('summary.subtitle', {
            recalled: stats.recalledFirstTry,
            total: stats.totalUniqueWords,
          })}
        </p>
      </div>

      <div className={styles.speedMetric}>
        <span className={styles.speedLabel}>{t('summary.avgSpeedLabel')}</span>
        <span className={styles.speedValue}>
          {t('summary.avgSpeedValue', {
            sec: formatAnswerSeconds(stats.averageAnswerMs),
          })}
        </span>
      </div>

      <div className={styles.breakdown}>
        <div className={styles.statCell}>
          <span className={styles.statValue}>{stats.gradeCounts[4]}</span>
          <span className={styles.statLabel}>{t('summary.easy')}</span>
        </div>
        <div className={styles.statCell}>
          <span className={styles.statValue}>{stats.gradeCounts[3]}</span>
          <span className={styles.statLabel}>{t('summary.good')}</span>
        </div>
        <div className={styles.statCell}>
          <span className={styles.statValue}>{stats.gradeCounts[2]}</span>
          <span className={styles.statLabel}>{t('summary.hard')}</span>
        </div>
        <div className={styles.statCell}>
          <span className={styles.statValue}>{stats.gradeCounts[1]}</span>
          <span className={styles.statLabel}>{t('summary.again')}</span>
        </div>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.primaryButton}
          onClick={onGoHome}
        >
          {t('summary.goHome')}
        </button>
        <button
          type="button"
          className={styles.secondaryButton}
          onClick={onStudyMore}
        >
          {t('summary.studyMore')}
        </button>
      </div>
    </section>
  );
}
