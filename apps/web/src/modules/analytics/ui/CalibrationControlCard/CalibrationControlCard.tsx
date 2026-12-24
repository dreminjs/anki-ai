import { useRecalibrateLevelMutation } from '../../mutations/use-recalibrate-level.mutation';
import styles from './CalibrationControlCard.module.css';

export interface CalibrationControlCardProps {
  isCalibrating: boolean;
  calibrationPercent: number;
  confidenceLabel: string;
}

export function CalibrationControlCard({
  isCalibrating,
  calibrationPercent,
  confidenceLabel,
}: CalibrationControlCardProps) {
  const recalibrateMutation = useRecalibrateLevelMutation();
  const clampedPercent = Math.min(100, Math.max(0, calibrationPercent));

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>Калибровка уровня</h2>
        <span className={styles.badge}>
          {isCalibrating ? `${clampedPercent}%` : confidenceLabel}
        </span>
      </div>

      {isCalibrating && (
        <div
          className={styles.track}
          role="progressbar"
          aria-label="Прогресс калибровки уровня"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clampedPercent}
        >
          <div
            className={styles.fill}
            style={{ width: `${clampedPercent}%` }}
          />
        </div>
      )}

      <p className={styles.description}>
        {isCalibrating
          ? 'Мы скрыли неподтверждённый переход и тихо подбираем комфортный уровень по твоим занятиям — словарю, текстам и ответам.'
          : 'Если уровень кажется слишком лёгким или сложным, можно сбросить калибровку. Все накопленные очки сохранятся.'}
      </p>

      {!isCalibrating && (
        <button
          type="button"
          className={styles.resetButton}
          disabled={recalibrateMutation.isPending}
          onClick={() => recalibrateMutation.mutate()}
        >
          {recalibrateMutation.isPending ? 'Сбрасываем...' : 'Сбросить калибровку'}
        </button>
      )}
    </section>
  );
}
