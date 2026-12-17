import type { CardPackItem } from '../models/card-pack.interface';
import { CardPackListItem } from './CardPackListItem';
import styles from './CardPackList.module.css';

export interface CardPackListProps {
  packs: CardPackItem[];
  locale: string;
  selectedPackIds: ReadonlySet<string>;
  formatWordsCount?: (count: number) => string;
  openPackLabel?: string;
  onToggle: (packId: string) => void;
  onOpenPack?: (packId: string) => void;
}

export function CardPackList({
  packs,
  locale,
  selectedPackIds,
  formatWordsCount,
  openPackLabel,
  onToggle,
  onOpenPack,
}: CardPackListProps) {
  return (
    <div className={styles.list}>
      {packs.map((pack) => (
        <CardPackListItem
          key={pack.id}
          pack={pack}
          locale={locale}
          selected={selectedPackIds.has(pack.id)}
          wordsCountLabel={formatWordsCount?.(pack.wordsCount)}
          openPackLabel={openPackLabel}
          onToggle={onToggle}
          onOpenPack={onOpenPack}
        />
      ))}
    </div>
  );
}
