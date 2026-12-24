import styles from './ContextPracticeSkeleton.module.css';

export function ContextPracticeSkeleton() {
  return (
    <>
      <div className={styles.skeletonCard} aria-busy="true">
        <div className={styles.rowBetween}>
          <span className={styles.pill} />
          <span className={styles.barSm} />
        </div>
        <span className={styles.barLine} />
        <span className={styles.barLineShort} />
        <span className={styles.inputBar} />
      </div>

      <div className={styles.skeletonCard} aria-busy="true">
        <span className={styles.cover} />
        <div className={styles.rowBetween}>
          <span className={styles.barEyebrow} />
          <span className={styles.barSm} />
        </div>
        <span className={styles.barHeading} />
        <span className={styles.barLine} />
      </div>
    </>
  );
}
