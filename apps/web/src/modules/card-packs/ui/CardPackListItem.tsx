import clsx from 'clsx';
import type { CardPackItem } from '../models/card-pack.interface';
import styles from './CardPackList.module.css';

export interface CardPackListItemProps {
  pack: CardPackItem;
  locale: string;
  selected: boolean;
  wordsCountLabel?: string;
  openPackLabel?: string;
  onToggle: (packId: string) => void;
  onOpenPack?: (packId: string) => void;
}

export function CardPackListItem({
  pack,
  locale,
  selected,
  wordsCountLabel,
  openPackLabel,
  onToggle,
  onOpenPack,
}: CardPackListItemProps) {
  const title = pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key;

  return (
    <div className={clsx(styles.packCard, selected && styles.packCardSelected)}>
      <button
        type="button"
        aria-pressed={selected}
        className={styles.packSelectButton}
        onClick={() => onToggle(pack.id)}
      >
        <span className={styles.packTitle}>{title}</span>
        <span className={styles.packMeta}>
          <span className={styles.levelBadge}>{pack.level}</span>
          <span>{wordsCountLabel ?? pack.wordsCount}</span>
          <span>{pack.interest.name}</span>
        </span>
        {selected && (
          <span className={styles.checkBadge} aria-hidden="true">
            ✓
          </span>
        )}
      </button>

      {selected && onOpenPack && openPackLabel && (
        <button
          type="button"
          className={styles.openPackButton}
          onClick={() => onOpenPack(pack.id)}
        >
          {openPackLabel}
        </button>
      )}
    </div>
  );
}
