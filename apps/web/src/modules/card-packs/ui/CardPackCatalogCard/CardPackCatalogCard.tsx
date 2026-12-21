import { chevronRightIcon } from '../../../../shared/ui/icons';
import { formatWordsCount } from '../../helpers/format-words-count';
import type { CardPackItem } from '../../models/card-pack.interface';
import styles from './CardPackCatalogCard.module.css';

export interface CardPackCatalogCardProps {
  pack: CardPackItem;
  locale: string;
  onOpen: (pack: CardPackItem) => void;
}

export function CardPackCatalogCard({
  pack,
  locale,
  onOpen,
}: CardPackCatalogCardProps) {
  const title = pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key;

  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onOpen(pack)}
    >
      <span className={styles.body}>
        <span className={styles.topRow}>
          <span className={styles.levelBadge}>{pack.level}</span>
          <span className={styles.interest}>{pack.interest.name}</span>
        </span>
        <span className={styles.title}>{title}</span>
        <span className={styles.meta}>
          {formatWordsCount(pack.wordsCount, locale)}
        </span>
      </span>

      <img
        src={chevronRightIcon}
        alt=""
        width={18}
        height={18}
        className={styles.chevron}
      />
    </button>
  );
}
