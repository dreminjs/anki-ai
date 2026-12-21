import { useEffect, useRef } from 'react';
import type { UserWordCard } from '../../models/words.interface';
import { UserWordCardItem } from '../UserWordCardItem';
import styles from './VirtualizedWordsList.module.css';

export interface VirtualizedWordsListProps {
  cards: UserWordCard[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onSelectCard: (cardId: string) => void;
  onLoadMore: () => void;
}

export function VirtualizedWordsList({
  cards,
  hasNextPage,
  isFetchingNextPage,
  onSelectCard,
  onLoadMore,
}: VirtualizedWordsListProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          onLoadMore();
        }
      },
      { rootMargin: '240px 0px' },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, onLoadMore, cards.length]);

  return (
    <section className={styles.boardWrapper}>
      <div className={styles.masonry}>
        {cards.map((card) => (
          <div key={card.id} className={styles.pinItem}>
            <UserWordCardItem card={card} onSelect={onSelectCard} />
          </div>
        ))}
      </div>

      {hasNextPage && (
        <div
          ref={sentinelRef}
          className={styles.loaderRow}
          aria-busy={isFetchingNextPage}
        >
          {isFetchingNextPage && (
            <>
              <span className={styles.loaderDot} />
              <span className={styles.loaderDot} />
              <span className={styles.loaderDot} />
            </>
          )}
        </div>
      )}
    </section>
  );
}
