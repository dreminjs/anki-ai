import type { ReactNode } from 'react';
import clsx from 'clsx';
import styles from './AcquaintanceForm.module.css';

export interface LanguageCardProps {
  label: string;
  icon: ReactNode;
  selected: boolean;
  onSelect: () => void;
}

export function LanguageCard({
  label,
  icon,
  selected,
  onSelect,
}: LanguageCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      className={clsx(
        styles.languageCard,
        selected && styles.languageCardSelected,
      )}
      onClick={onSelect}
    >
      <span className={styles.cardIcon} aria-hidden="true">
        {icon}
      </span>
      <span className={styles.cardLabel}>{label}</span>
      {selected && (
        <span className={styles.checkBadge} aria-hidden="true">
          ✓
        </span>
      )}
    </button>
  );
}
