import { useRecalibrateLevelMutation } from '../../mutations/use-recalibrate-level.mutation';
import styles from './CalibrationControlCard.module.css';

export interface CalibrationControlCardProps {
  isCalibrating: boolean;
  confidenceLabel: string;
}

export function CalibrationControlCard({
  isCalibrating,
  confidenceLabel,
}: CalibrationControlCardProps) {
  const recalibrateMutation = useRecalibrateLevelMutation();

  return (
    <section className={styles.card}>
      <div className={styles.header}>
        <h2 className={styles.title}>Калибровка уровня</h2>
        <span className={styles.badge}>
          {isCalibrating ? 'идёт в фоне' : confidenceLabel}
        </span>
      </div>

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
