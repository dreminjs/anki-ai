import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { CardPackMeaningCard } from '../../../card-packs';
import styles from './CardPackDetail.module.css';

export interface CardPackWordListProps {
  cards: CardPackMeaningCard[];
  isPackSelected: boolean;
  selectedCardIds: ReadonlySet<string>;
  excludedCardIds: ReadonlySet<string>;
  onToggleCard: (cardId: string) => void;
}

export function CardPackWordList({
  cards,
  isPackSelected,
  selectedCardIds,
  excludedCardIds,
  onToggleCard,
}: CardPackWordListProps) {
  const { t } = useTranslation('auth');

  return (
    <div className={styles.wordList}>
      {cards.map((card) => {
        const isActive = isPackSelected
          ? !excludedCardIds.has(card.id)
          : selectedCardIds.has(card.id);

        return (
          <button
            key={card.id}
            type="button"
            aria-pressed={isActive}
            className={clsx(
              styles.wordCard,
              !isActive && styles.wordCardExcluded,
            )}
            onClick={() => onToggleCard(card.id)}
          >
            <span className={styles.wordBody}>
              <span className={styles.wordLine}>
                <span className={styles.wordLemma}>{card.lexeme.lemma}</span>
                {' — '}
                <span className={styles.wordTranslation}>
                  {card.translation}
                </span>
              </span>
              {!isActive && (
                <span className={styles.alreadyKnownLabel}>
                  {t('form.packDetail.alreadyKnown')}
                </span>
              )}
            </span>

            <span
              className={clsx(
                styles.statusCircle,
                !isActive && styles.statusCircleExcluded,
              )}
              aria-hidden="true"
            >
              ✓
            </span>
          </button>
        );
      })}
    </div>
  );
}
