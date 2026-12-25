import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { resolveLocalizedPackTitle } from '../../helpers/curated-pack-categories';
import { formatWordsCount } from '../../helpers/format-words-count';
import { resolvePackFallbackCover } from '../../helpers/resolve-pack-cover';
import type { CardPackItem } from '../../models/card-pack.interface';
import checkWhiteIcon from '../icons/check-white.svg';
import styles from './CuratedPackShelfCard.module.css';

export interface CuratedPackShelfCardProps {
  pack: CardPackItem;
  locale: string;
  indexInShelf?: number;
  variant?: 'shelf' | 'grid';
  onOpen: (packId: string) => void;
}

export function CuratedPackShelfCard({
  pack,
  locale,
  indexInShelf = 0,
  variant = 'shelf',
  onOpen,
}: CuratedPackShelfCardProps) {
  const { t } = useTranslation('cardPacks');
  const title = resolveLocalizedPackTitle(pack, locale);
  const addedCount = pack.addedCount ?? 0;
  const totalCount = Math.max(pack.wordsCount, 0);
  const isComplete = totalCount > 0 && addedCount >= totalCount;
  const progressPercent =
    totalCount > 0
      ? Math.min(100, Math.round((addedCount / totalCount) * 100))
      : 0;

  const coverSrc =
    pack.coverUrl || resolvePackFallbackCover(pack, indexInShelf);

  return (
    <button
      type="button"
      className={clsx(styles.card, variant === 'grid' && styles.cardGrid)}
      onClick={() => onOpen(pack.id)}
    >
      <div className={styles.coverFrame}>
        <img
          src={coverSrc}
          alt=""
          loading="lazy"
          className={styles.coverImage}
        />

        <div className={styles.topBadges}>
          <span className={styles.wordsBadge}>
            {formatWordsCount(totalCount, locale)}
          </span>

          {isComplete ? (
            <span className={styles.completeBadge}>
              <img
                src={checkWhiteIcon}
                alt=""
                width={11}
                height={11}
                aria-hidden="true"
              />
              {t('page.doneBadge')}
            </span>
          ) : (
            <span className={styles.levelBadge}>{pack.level}</span>
          )}
        </div>

        {addedCount > 0 && !isComplete && (
          <div className={styles.progressOverlay} aria-hidden="true">
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className={styles.caption}>
        <h3 className={styles.title}>{title}</h3>
        {addedCount > 0 && !isComplete && (
          <span className={styles.progressMeta}>
            {t('page.progressLabel', {
              added: addedCount,
              total: totalCount,
            })}
          </span>
        )}
      </div>
    </button>
  );
}
