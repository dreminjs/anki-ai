import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../../../home';
import { formatAnswerSeconds } from '../../helpers/grade-preview';
import { useStudySessionStore } from '../../store/study-session.store';
import styles from './StudySummaryCard.module.css';

export interface StudySummaryCardProps {
  onGoHome: () => void;
  onStudyMore: () => void;
}

export function StudySummaryCard({
  onGoHome,
  onStudyMore,
}: StudySummaryCardProps) {
  const { t } = useTranslation('study');
  const totalUniqueWords = useStudySessionStore((s) => s.totalUniqueWords);
  const recalledFirstTry = useStudySessionStore(
    (s) => s.recalledFirstTryIds.size,
  );
  const totalSwipes = useStudySessionStore((s) => s.totalSwipes);
  const totalAnswerMs = useStudySessionStore((s) => s.totalAnswerMs);
  const gradeCounts = useStudySessionStore((s) => s.gradeCounts);

  const averageAnswerMs =
    totalSwipes > 0 ? Math.round(totalAnswerMs / totalSwipes) : 0;

  return (
    <section className={styles.card}>
      <GhostMascot size={78} />

      <div className={styles.heading}>
        <h1 className={styles.title}>{t('summary.title')}</h1>
        <p className={styles.subtitle}>
          {t('summary.subtitle', {
            recalled: recalledFirstTry,
            total: totalUniqueWords,
          })}
        </p>
      </div>

      <div className={styles.speedMetric}>
        <span className={styles.speedLabel}>{t('summary.avgSpeedLabel')}</span>
        <span className={styles.speedValue}>
          {t('summary.avgSpeedValue', {
            sec: formatAnswerSeconds(averageAnswerMs),
          })}
        </span>
      </div>

      <div className={styles.breakdown}>
        <div className={styles.statCell}>
          <span className={styles.statValue}>{gradeCounts[4]}</span>
          <span className={styles.statLabel}>{t('summary.easy')}</span>
        </div>
        <div className={styles.statCell}>
          <span className={styles.statValue}>{gradeCounts[3]}</span>
          <span className={styles.statLabel}>{t('summary.good')}</span>
        </div>
        <div className={styles.statCell}>
          <span className={styles.statValue}>{gradeCounts[2]}</span>
          <span className={styles.statLabel}>{t('summary.hard')}</span>
        </div>
        <div className={styles.statCell}>
          <span className={styles.statValue}>{gradeCounts[1]}</span>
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
