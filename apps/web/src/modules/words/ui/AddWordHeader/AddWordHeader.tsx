import { useTranslation } from 'react-i18next';
import { LanguageProfilePill } from '../LanguageProfilePill';
import styles from './AddWordHeader.module.css';

export interface AddWordHeaderProps {
  targetLanguageCode: string;
  onTargetLanguageChange: (code: string) => void;
  onBack: () => void;
}

export function AddWordHeader({
  targetLanguageCode,
  onTargetLanguageChange,
  onBack,
}: AddWordHeaderProps) {
  const { t } = useTranslation('words');

  return (
    <header className={styles.header}>
      <div className={styles.headerLeft}>
        <button
          type="button"
          className={styles.backButton}
          aria-label={t('addWord.backAriaLabel')}
          onClick={onBack}
        >
          <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
            <path
              d="M12.5 4.5L7 10L12.5 15.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <h1 className={styles.title}>{t('addWord.title')}</h1>
      </div>

      <LanguageProfilePill
        value={targetLanguageCode}
        onChange={onTargetLanguageChange}
      />
    </header>
  );
}
