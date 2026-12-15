import arrowLeftIcon from './arrow-left.svg';
import styles from './ConfirmEmailForm.module.css';

interface BackButtonProps {
  ariaLabel: string;
  onClick: () => void;
}

export function BackButton({ ariaLabel, onClick }: BackButtonProps) {
  return (
    <button
      type="button"
      className={styles.backButton}
      aria-label={ariaLabel}
      onClick={onClick}
    >
      <img src={arrowLeftIcon} alt="arrow left icon" width={18} height={18} />
    </button>
  );
}
