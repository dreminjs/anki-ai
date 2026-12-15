import styles from './InterestsForm.module.css';

const SKELETON_GROUPS = [
  { id: 'g1', chips: [118, 102, 92, 126] },
  { id: 'g2', chips: [132, 110, 96, 124] },
  { id: 'g3', chips: [112, 98, 120] },
];

export function InterestsSkeleton() {
  return (
    <div className={styles.groups} aria-busy="true" aria-label="Loading">
      {SKELETON_GROUPS.map((group) => (
        <div key={group.id} className={styles.group}>
          <div className={styles.skeletonTitle} />
          <div className={styles.chipList}>
            {group.chips.map((width, index) => (
              <div
                key={index}
                className={styles.skeletonChip}
                style={{ width }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
