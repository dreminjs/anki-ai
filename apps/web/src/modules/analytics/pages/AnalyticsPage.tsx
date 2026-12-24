import { useNavigate } from 'react-router';
import { chevronRightIcon, Grid, RetryBox } from '../../../shared/ui';
import { CalibrationVerdictBanner, GhostMascot } from '../../home';
import { useProgressOverviewQuery } from '../queries/use-progress-overview.query';
import { CalibrationControlCard } from '../ui/CalibrationControlCard/CalibrationControlCard';
import { CalibrationRulesCard } from '../ui/CalibrationRulesCard/CalibrationRulesCard';
import styles from './AnalyticsPage.module.css';

const CONFIDENCE_LABEL: Record<string, string> = {
  UNVERIFIED: 'идёт калибровка',
  PROVISIONAL: 'ориентировочно',
  CONFIRMED: 'подтверждён',
};

export function AnalyticsPage() {
  const navigate = useNavigate();
  const { data, isPending, isError, refetch } = useProgressOverviewQuery();

  const confidenceLabel =
    CONFIDENCE_LABEL[data?.levelConfidence ?? 'UNVERIFIED'] ?? 'ориентировочно';

  return (
    <Grid as="main" columns={1} gap="md" className={styles.page}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          aria-label="Назад"
          onClick={() => void navigate(-1)}
        >
          <img
            src={chevronRightIcon}
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
            className={styles.backIcon}
          />
        </button>
        <h1 className={styles.title}>Аналитика</h1>
      </header>

      {isPending && <div className={styles.skeleton} aria-busy="true" />}

      {!isPending && isError && (
        <RetryBox
          message="Не удалось загрузить аналитику прогресса."
          retryLabel="Повторить"
          onRetry={() => void refetch()}
        />
      )}

      {!isPending && !isError && data && (
        <>
          {data.pendingVerdict && (
            <CalibrationVerdictBanner verdict={data.pendingVerdict} />
          )}

          {!data.isCalibrating && (
            <section className={styles.card}>
              <div className={styles.levelTop}>
                <div>
                  <div className={styles.levelHeading}>
                    {data.currentLevel} → {data.targetLevel}
                  </div>
                  <span className={styles.confidence}>{confidenceLabel}</span>
                </div>
                <span className={styles.percent}>{data.progressPercent}%</span>
              </div>

              <div
                className={styles.track}
                role="progressbar"
                aria-valuenow={data.progressPercent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div
                  className={styles.fill}
                  style={{ width: `${data.progressPercent}%` }}
                />
              </div>

              <p className={styles.pointsMeta}>
                {data.levelPoints} / {data.thresholdPoints} очков перехода
              </p>
            </section>
          )}

          <CalibrationControlCard
            isCalibrating={data.isCalibrating}
            calibrationPercent={data.calibrationPercent}
            confidenceLabel={confidenceLabel}
          />

          <section className={styles.metricsGrid}>
            <div className={styles.metricCard}>
              <span className={styles.metricValue}>{data.streakDays}</span>
              <span className={styles.metricLabel}>Серия дней</span>
              <span className={styles.metricHint}>
                Заморозок: {data.streakFreezesLeft}
              </span>
            </div>
            <div className={styles.metricCard}>
              <span className={styles.metricValue}>{data.totalWords}</span>
              <span className={styles.metricLabel}>Слов в словаре</span>
              <span className={styles.metricHint}>
                Повторено за неделю: {data.weeklyAddedWords}
              </span>
            </div>
          </section>

          <section className={styles.card}>
            <h2 className={styles.sectionTitle}>Вклад в уровень</h2>

            {[
              {
                label: 'Письмо',
                weight: data.skills.writing.weightPercent,
                percent: data.skills.writing.progressPercent,
                isActive: data.skills.writing.isActive ?? data.skills.writing.weightPercent > 0,
              },
              {
                label: 'Чтение и квизы',
                weight: data.skills.reading.weightPercent,
                percent: data.skills.reading.progressPercent,
                isActive: data.skills.reading.isActive ?? data.skills.reading.weightPercent > 0,
              },
              {
                label: 'Словарь',
                weight: data.skills.vocabulary.weightPercent,
                percent: data.skills.vocabulary.progressPercent,
                isActive: data.skills.vocabulary.isActive ?? data.skills.vocabulary.weightPercent > 0,
              },
            ].map((skill) => (
              <div key={skill.label} className={styles.skillRow}>
                <div className={styles.skillHeader}>
                  <span className={styles.skillLabel}>{skill.label}</span>
                  <span className={styles.skillMeta}>
                    {skill.isActive
                      ? `вес ${skill.weight}% · ${skill.percent}%`
                      : 'пока не используется'}
                  </span>
                </div>
                <div className={styles.trackSmall}>
                  <div
                    className={styles.fill}
                    style={{ width: `${skill.isActive ? skill.percent : 0}%` }}
                  />
                </div>
              </div>
            ))}
          </section>

          <section className={styles.verdictCard}>
            <GhostMascot size={56} className={styles.mascot} />
            <div className={styles.verdictBody}>
              <span className={styles.verdictEyebrow}>Совет Глима</span>
              <p className={styles.verdictText}>{data.verdict}</p>
            </div>
          </section>

          <CalibrationRulesCard />
        </>
      )}
    </Grid>
  );
}
