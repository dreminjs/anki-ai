import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import micIcon from './icons/mic.svg';
import styles from './DailyQuestionCard.module.css';

export interface DailyQuestionTriggerRowProps {
  draft: string;
  onOpenComposer: (withVoice?: boolean) => void;
}

export function DailyQuestionTriggerRow({
  draft,
  onOpenComposer,
}: DailyQuestionTriggerRowProps) {
  const { t } = useTranslation('home');
  const trimmedDraft = draft.trim();

  return (
    <div className={styles.composerTriggerRow}>
      <button
        type="button"
        className={styles.inputTrigger}
        onClick={() => onOpenComposer(false)}
      >
        <span
          className={clsx(
            styles.inputTriggerText,
            trimmedDraft && styles.inputTriggerDraft,
          )}
        >
          {trimmedDraft || t('question.inputPlaceholder')}
        </span>
      </button>

      <button
        type="button"
        className={styles.micButton}
        aria-label={t('question.voiceAriaLabel')}
        onClick={() => onOpenComposer(true)}
      >
        <img src={micIcon} alt="" width={18} height={18} aria-hidden="true" />
      </button>
    </div>
  );
}
