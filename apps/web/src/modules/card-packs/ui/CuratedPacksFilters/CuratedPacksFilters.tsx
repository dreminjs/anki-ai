import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { CURATED_PACK_CATEGORIES } from '../../helpers/curated-pack-categories';
import type {
  CardPackLevelFilter,
  CuratedPackCategoryFilter,
} from '../../models/card-pack.interface';
import styles from './CuratedPacksFilters.module.css';

const CATEGORY_FILTERS: readonly CuratedPackCategoryFilter[] = [
  'ALL',
  ...CURATED_PACK_CATEGORIES,
];

const LEVEL_FILTERS: ReadonlyArray<Exclude<CardPackLevelFilter, 'ALL'>> = [
  'A1',
  'A2',
  'B1',
  'B2',
  'C1',
];

export interface CuratedPacksFiltersProps {
  activeCategory: CuratedPackCategoryFilter;
  activeLevel: CardPackLevelFilter;
  onCategoryChange: (category: CuratedPackCategoryFilter) => void;
  onLevelToggle: (level: Exclude<CardPackLevelFilter, 'ALL'>) => void;
}

export function CuratedPacksFilters({
  activeCategory,
  activeLevel,
  onCategoryChange,
  onLevelToggle,
}: CuratedPacksFiltersProps) {
  const { t } = useTranslation('cardPacks');

  return (
    <div
      className={styles.filtersStack}
      role="region"
      aria-label={t('page.title')}
    >
      <div className={styles.row}>
        {CATEGORY_FILTERS.map((category) => {
          const isActive = activeCategory === category;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={isActive}
              className={clsx(styles.chip, isActive && styles.chipActive)}
              onClick={() => onCategoryChange(category)}
            >
              {t(`categories.${category}`)}
            </button>
          );
        })}
      </div>

      <div className={styles.levelRow}>
        {LEVEL_FILTERS.map((level) => {
          const isActive = activeLevel === level;
          return (
            <button
              key={level}
              type="button"
              aria-pressed={isActive}
              className={clsx(
                styles.chip,
                styles.levelChip,
                isActive && styles.levelChipActive,
              )}
              onClick={() => onLevelToggle(level)}
            >
              {level}
            </button>
          );
        })}
      </div>
    </div>
  );
}
