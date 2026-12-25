import { formatWordsCount } from '../../helpers/format-words-count';
import type { CardPackItem } from '../../models/card-pack.interface';
import packMotifIcon from '../icons/pack-motif.svg';
import styles from './CuratedPackGridCard.module.css';

export interface CuratedPackGridCardProps {
  pack: CardPackItem;
  locale: string;
  onOpen: (packId: string) => void;
}

export function CuratedPackGridCard({
  pack,
  locale,
  onOpen,
}: CuratedPackGridCardProps) {
  const title = pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key;
  const addedCount = pack.addedCount ?? 0;
  const totalCount = Math.max(pack.wordsCount, 0);
  const progressPercent =
    totalCount > 0 ? Math.min(100, Math.round((addedCount / totalCount) * 100)) : 0;

  return (
    <button
      type="button"
      className={styles.card}
      onClick={() => onOpen(pack.id)}
    >
      <div className={styles.media}>
        {pack.coverUrl ? (
          <img
            src={pack.coverUrl}
            alt=""
            className={styles.coverImage}
          />
        ) : (
          <img
            src={packMotifIcon}
            alt=""
            width={68}
            height={51}
            aria-hidden="true"
          />
        )}
      </div>

      <div className={styles.body}>
        <h3 className={styles.title}>{title}</h3>

        <div className={styles.metaRow}>
          <span className={styles.meta}>
            {pack.level} · {formatWordsCount(totalCount, locale)}
          </span>
          {addedCount > 0 && (
            <div className={styles.progressTrack} aria-hidden="true">
              <div
                className={styles.progressFill}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          )}
        </div>
      </div>
    </button>
  );
}
