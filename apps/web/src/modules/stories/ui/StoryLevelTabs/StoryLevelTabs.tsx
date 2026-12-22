import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { StoryLevelFilter } from '../../models/stories.interface';
import styles from './StoryLevelTabs.module.css';

const LEVEL_TABS: StoryLevelFilter[] = ['ALL', 'FAVORITES', 'A2', 'B1', 'B2', 'C1'];

export interface StoryLevelTabsProps {
  activeLevel: StoryLevelFilter;
  onChange: (level: StoryLevelFilter) => void;
}

export function StoryLevelTabs({
  activeLevel,
  onChange,
}: StoryLevelTabsProps) {
  const { t } = useTranslation('stories');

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
            {level === 'ALL'
              ? t('feed.allLevels')
              : level === 'FAVORITES'
                ? t('feed.favoritesTab')
                : level}
          </button>
        );
      })}
    </div>
  );
}
