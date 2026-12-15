import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { Grid } from '../../../../shared/ui';
import styles from './SetupLevelAndPace.module.css';

export type DailyPaceOption = 5 | 10 | 15;

const DAILY_PACES: Array<{
  value: DailyPaceOption;
  key: 'pace5' | 'pace10' | 'pace15';
  recommended?: boolean;
}> = [
  { value: 5, key: 'pace5' },
  { value: 10, key: 'pace10', recommended: true },
  { value: 15, key: 'pace15' },
];

export interface PaceListProps {
  value: number;
  onChange: (limit: DailyPaceOption) => void;
}

export function PaceList({ value, onChange }: PaceListProps) {
  const { t } = useTranslation('auth');
  const label = t('form.levelAndPace.paceLabel');

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionLabel}>{label}</span>
      </div>

      <Grid columns={3} gap="sm" role="radiogroup" aria-label={label}>
        {DAILY_PACES.map((pace) => {
          const selected = value === pace.value;
          return (
            <button
              key={pace.value}
              type="button"
              role="radio"
              aria-checked={selected}
              className={clsx(
                styles.paceCard,
                selected && styles.paceCardSelected,
              )}
              onClick={() => onChange(pace.value)}
            >
              {pace.recommended && (
                <span className={styles.recommendedBadge}>
                  {t('form.levelAndPace.recommended')}
                </span>
              )}
              <span className={styles.paceTitle}>
                {t(`form.levelAndPace.paces.${pace.key}.title`)}
              </span>
              <span className={styles.paceSubtitle}>
                {t(`form.levelAndPace.paces.${pace.key}.subtitle`)}
              </span>
            </button>
          );
        })}
      </Grid>
    </div>
  );
}
