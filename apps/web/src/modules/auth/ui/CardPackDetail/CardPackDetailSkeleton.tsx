import styles from './CardPackDetail.module.css';

const SKELETON_COUNT = 6;

export function CardPackDetailSkeleton() {
  return (
    <div className={styles.wordList} aria-busy="true" aria-label="Loading">
      {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
        <div key={index} className={styles.skeletonCard} />
      ))}
    </div>
  );
}
