import { useTranslation } from 'react-i18next';
import { formatWordsCount } from '../../helpers/format-words-count';
import type { CardPackItem } from '../../models/card-pack.interface';
import arrowRightIcon from '../icons/arrow-right.svg';
import packMotifIcon from '../icons/pack-motif.svg';
import styles from './CuratedPackHeroCard.module.css';

export interface CuratedPackHeroCardProps {
  pack: CardPackItem;
  locale: string;
  onOpen: (packId: string) => void;
}

export function CuratedPackHeroCard({
  pack,
  locale,
  onOpen,
}: CuratedPackHeroCardProps) {
  const { t } = useTranslation('cardPacks');
  const title = pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key;
  const addedCount = pack.addedCount ?? 0;
  const totalCount = Math.max(pack.wordsCount, 0);
  const progressPercent =
    totalCount > 0 ? Math.min(100, Math.round((addedCount / totalCount) * 100)) : 0;
  const categoryKey = pack.categoryTag ?? 'daily';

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
          <div className={styles.placeholder}>
            <img
              src={packMotifIcon}
              alt=""
              width={96}
              height={72}
              aria-hidden="true"
            />
            <span className={styles.placeholderStamp}>{pack.level}</span>
          </div>
        )}
      </div>

      <div className={styles.body}>
        <div className={styles.main}>
          <div className={styles.metaRow}>
            <span className={styles.categoryTag}>
              {t(`categories.${categoryKey}`)}
            </span>
            <span className={styles.metaText}>
              {pack.level} · {formatWordsCount(totalCount, locale)}
            </span>
            {addedCount === 0 && (
              <span className={styles.newBadge}>{t('page.newBadge')}</span>
            )}
          </div>

          <h2 className={styles.title}>{title}</h2>

          {addedCount > 0 && (
            <div className={styles.progressWrap}>
              <div className={styles.progressTrack} aria-hidden="true">
                <div
                  className={styles.progressFill}
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span className={styles.progressLabel}>
                {t('page.progressLabel', {
                  added: addedCount,
                  total: totalCount,
                })}
              </span>
            </div>
          )}
        </div>

        <span className={styles.arrowWrap} aria-hidden="true">
          <img
            src={arrowRightIcon}
            alt=""
            width={18}
            height={18}
          />
        </span>
      </div>
    </button>
  );
}
