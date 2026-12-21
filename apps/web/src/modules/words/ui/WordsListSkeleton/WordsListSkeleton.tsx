import styles from './WordsListSkeleton.module.css';

const SKELETON_ROWS = [0, 1, 2, 3];

export function WordsListSkeleton() {
  return (
    <div className={styles.list} aria-busy="true">
      {SKELETON_ROWS.map((row) => (
        <div key={row} className={styles.card}>
          <div className={styles.wordBar} />
          <div className={styles.meaningBar} />
        </div>
      ))}
    </div>
  );
}
