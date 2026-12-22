import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './CalibrationHintBanner.module.css';

const DISMISS_STORAGE_KEY = 'anki-ai:calibration-hint-dismissed';

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function CalibrationHintBanner() {
  const { t } = useTranslation('home');
  const [dismissed, setDismissed] = useState<boolean>(readDismissed);

  if (dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, '1');
    } catch {
      // Ignore storage errors (private mode, quota).
    }
  };

  return (
    <aside className={styles.banner} role="note">
      <p className={styles.text}>{t('progress.calibrationBannerText')}</p>
      <button
        type="button"
        className={styles.closeButton}
        onClick={handleDismiss}
        aria-label={t('progress.calibrationBannerDismiss')}
      >
        ×
      </button>
    </aside>
  );
}
