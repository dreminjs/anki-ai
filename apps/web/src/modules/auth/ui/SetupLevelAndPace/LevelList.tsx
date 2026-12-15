import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { Grid } from '../../../../shared/ui';
import type { OnboardingCefrLevel } from '../../../user';
import styles from './SetupLevelAndPace.module.css';

export type StartingLevelOption = Extract<
  OnboardingCefrLevel,
  'A1' | 'B1' | 'B2' | 'C1'
>;

const STARTING_LEVELS: StartingLevelOption[] = ['A1', 'B1', 'B2', 'C1'];

export interface LevelListProps {
  value: OnboardingCefrLevel;
  onChange: (level: StartingLevelOption) => void;
}

export function LevelList({ value, onChange }: LevelListProps) {
  const { t } = useTranslation('auth');
  const label = t('form.levelAndPace.levelLabel');

  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <span className={styles.sectionLabel}>{label}</span>
      </div>

      <Grid columns={2} gap="md" role="radiogroup" aria-label={label}>
        {STARTING_LEVELS.map((level) => {
          const selected = value === level || (level === 'A1' && value === 'A2');
          return (
            <button
              key={level}
              type="button"
              role="radio"
              aria-checked={selected}
              className={clsx(
                styles.levelCard,
                selected && styles.levelCardSelected,
              )}
              onClick={() => onChange(level)}
            >
              <span className={styles.levelTitle}>
                {t(`form.levelAndPace.levels.${level}.title`)}
              </span>
              <span className={styles.levelSubtitle}>
                {t(`form.levelAndPace.levels.${level}.subtitle`)}
              </span>
              {selected && (
                <span className={styles.checkBadge} aria-hidden="true">
                  ✓
                </span>
              )}
            </button>
          );
        })}
      </Grid>

      <p className={styles.hint}>
        <span className={styles.hintIcon} aria-hidden="true">
          ✦
        </span>
        {t('form.levelAndPace.levelHint')}
      </p>
    </div>
  );
}
