import clsx from 'clsx';
import type { InterestGroup } from '../../../interests';
import styles from './InterestsForm.module.css';

export interface InterestsListProps {
  groups: InterestGroup[];
  selectedIds: ReadonlySet<string>;
  isMaxReached: boolean;
  onToggle: (id: string) => void;
}

export function InterestsList({
  groups,
  selectedIds,
  isMaxReached,
  onToggle,
}: InterestsListProps) {
  return (
    <div className={styles.groups}>
      {groups.map((group) => (
        <section key={group.category.id} className={styles.group}>
          <h2 className={styles.groupTitle}>{group.category.name}</h2>
          <div className={styles.chipList}>
            {group.interests.map((interest) => {
              const selected = selectedIds.has(interest.id);
              const disabled = !selected && isMaxReached;

              return (
                <button
                  key={interest.id}
                  type="button"
                  aria-pressed={selected}
                  disabled={disabled}
                  className={clsx(
                    styles.chip,
                    selected && styles.chipSelected,
                  )}
                  onClick={() => onToggle(interest.id)}
                >
                  {interest.name}
                </button>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
