import { useTranslation } from 'react-i18next';
import type { CardPackDetail } from '../../models/card-pack.interface';
import arrowLeftIcon from '../icons/arrow-left.svg';
import packMotifIcon from '../icons/pack-motif.svg';
import styles from './CuratedPackDetailSheet.module.css';

export interface CuratedPackDetailHeaderProps {
  pack: CardPackDetail | null;
  locale: string;
  toLearnCount: number;
  knownCount: number;
  excludedCount: number;
  onClose: () => void;
}

export function CuratedPackDetailHeader({
  pack,
  locale,
  toLearnCount,
  knownCount,
  excludedCount,
  onClose,
}: CuratedPackDetailHeaderProps) {
  const { t } = useTranslation('cardPacks');
  const title = pack
    ? (pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key)
    : '';

  return (
    <header className={styles.header}>
      <div className={styles.headerTopRow}>
        <button
          type="button"
          className={styles.backButton}
          aria-label={t('detail.backAria')}
          onClick={onClose}
        >
          <img
            src={arrowLeftIcon}
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
          />
          <span>{t('detail.backLabel')}</span>
        </button>

        {pack && <span className={styles.levelBadge}>{pack.level}</span>}
      </div>

      {pack && (
        <div className={styles.packIntro}>
          <div className={styles.miniCover}>
            {pack.coverUrl ? (
              <img
                src={pack.coverUrl}
                alt=""
                className={styles.miniCoverImg}
              />
            ) : (
              <img
                src={packMotifIcon}
                alt=""
                width={34}
                height={26}
                aria-hidden="true"
              />
            )}
          </div>

          <div className={styles.packTitleWrap}>
            <h2 id="curated-pack-detail-title" className={styles.packTitle}>
              {title}
            </h2>
            <p className={styles.counters}>
              {t('detail.counters', {
                toLearn: toLearnCount,
                known: knownCount,
                excluded: excludedCount,
              })}
            </p>
          </div>
        </div>
      )}
    </header>
  );
}
