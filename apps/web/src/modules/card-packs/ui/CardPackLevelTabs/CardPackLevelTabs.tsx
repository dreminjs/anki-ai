import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { CardPackLevelFilter } from '../../models/card-pack.interface';
import styles from './CardPackLevelTabs.module.css';

const LEVEL_TABS: CardPackLevelFilter[] = ['ALL', 'A1', 'A2', 'B1', 'B2', 'C1'];

export interface CardPackLevelTabsProps {
  activeLevel: CardPackLevelFilter;
  onChange: (level: CardPackLevelFilter) => void;
}

export function CardPackLevelTabs({
  activeLevel,
  onChange,
}: CardPackLevelTabsProps) {
  const { t } = useTranslation('cardPacks');

  return (
    <div className={styles.tabs} role="tablist">
      {LEVEL_TABS.map((level) => {
        const isActive = activeLevel === level;
        return (
          <button
            key={level}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={clsx(styles.tab, isActive && styles.tabActive)}
            onClick={() => onChange(level)}
          >
            {level === 'ALL' ? t('page.allLevels') : level}
          </button>
        );
      })}
    </div>
  );
}
