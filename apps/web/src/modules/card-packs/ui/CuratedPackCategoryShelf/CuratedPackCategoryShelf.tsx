import { useTranslation } from 'react-i18next';
import type { TCuratedPackCategory } from 'types';
import { chevronRightIcon } from '../../../../shared/ui';
import type { CuratedPackShelfGroup } from '../../models/card-pack.interface';
import { CuratedPackShelfCard } from '../CuratedPackShelfCard/CuratedPackShelfCard';
import styles from './CuratedPackCategoryShelf.module.css';

export interface CuratedPackCategoryShelfProps {
  shelf: CuratedPackShelfGroup;
  locale: string;
  onSelectCategory: (category: TCuratedPackCategory) => void;
  onOpenPack: (packId: string) => void;
}

export function CuratedPackCategoryShelf({
  shelf,
  locale,
  onSelectCategory,
  onOpenPack,
}: CuratedPackCategoryShelfProps) {
  const { t } = useTranslation('cardPacks');
  const categoryTitle = t(`categories.${shelf.category}`);

  return (
    <section className={styles.shelf} aria-label={categoryTitle}>
      <div className={styles.headerRow}>
        <button
          type="button"
          className={styles.headingButton}
          aria-label={t('page.openCategoryAria', { category: categoryTitle })}
          onClick={() => onSelectCategory(shelf.category)}
        >
          <h2 className={styles.heading}>{categoryTitle}</h2>
          <img
            src={chevronRightIcon}
            alt=""
            width={16}
            height={16}
            aria-hidden="true"
            className={styles.chevron}
          />
        </button>

        <span className={styles.countPill}>{shelf.packs.length}</span>
      </div>

      <div className={styles.track}>
        {shelf.packs.map((pack, index) => (
          <CuratedPackShelfCard
            key={pack.id}
            pack={pack}
            locale={locale}
            indexInShelf={index}
            variant="shelf"
            onOpen={onOpenPack}
          />
        ))}
      </div>
    </section>
  );
}
