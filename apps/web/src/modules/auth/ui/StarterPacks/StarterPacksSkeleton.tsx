import styles from './StarterPacksForm.module.css';

const SKELETON_COUNT = 5;

export function StarterPacksSkeleton() {
  return (
    <div className={styles.list} aria-busy="true" aria-label="Loading">
      {Array.from({ length: SKELETON_COUNT }).map((_, index) => (
        <div key={index} className={styles.skeletonCard} />
      ))}
    </div>
  );
}
