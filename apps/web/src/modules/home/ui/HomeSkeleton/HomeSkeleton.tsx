import styles from './HomeSkeleton.module.css';

export function HomeSkeleton() {
  return (
    <div className={styles.stack} aria-busy="true" aria-label="Загрузка главной страницы">
      {/* Level progress card skeleton */}
      <div className={styles.card}>
        <div className={styles.rowBetween}>
          <span className={styles.barTitle} />
          <span className={styles.barSm} />
        </div>
        <div className={styles.pillsRow}>
          <span className={styles.barMetric} />
          <span className={styles.pill} />
          <span className={styles.pillShort} />
        </div>
        <div className={styles.progressRow}>
          <span className={styles.progressTrack} />
          <span className={styles.barPercent} />
        </div>
      </div>

      {/* Today words card skeleton */}
      <div className={styles.cardSoft}>
        <div className={styles.rowBetween}>
          <span className={styles.barEyebrow} />
          <span className={styles.barSm} />
        </div>
        <span className={styles.barHeading} />
        <span className={styles.barSubtitle} />
        <div className={styles.pillsRow}>
          <span className={styles.wordChip} />
          <span className={styles.wordChipWide} />
          <span className={styles.wordChip} />
        </div>
        <span className={styles.ctaBar} />
      </div>
    </div>
  );
}
