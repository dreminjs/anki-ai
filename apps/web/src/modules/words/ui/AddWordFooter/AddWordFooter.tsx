import { useTranslation } from 'react-i18next';
import styles from './AddWordFooter.module.css';

export interface AddWordFooterProps {
  submitLabel: string;
  isSubmitDisabled: boolean;
  onOpenCustomSheet: () => void;
  onSubmit: () => void;
}

export function AddWordFooter({
  submitLabel,
  isSubmitDisabled,
  onOpenCustomSheet,
  onSubmit,
}: AddWordFooterProps) {
  const { t } = useTranslation('words');

  return (
    <div className={styles.footer}>
      <div className={styles.inner}>
        <button
          type="button"
          className={styles.customTriggerButton}
          onClick={onOpenCustomSheet}
        >
          {t('addWord.customSheet.triggerButton')}
        </button>

        <button
          type="button"
          disabled={isSubmitDisabled}
          className={styles.submitButton}
          onClick={onSubmit}
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
