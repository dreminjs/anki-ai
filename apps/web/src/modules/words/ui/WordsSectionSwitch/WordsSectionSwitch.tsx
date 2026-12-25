import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import styles from './WordsSectionSwitch.module.css';

export type WordsSectionId = 'words' | 'packs';

export interface WordsSectionSwitchProps {
  activeSection: WordsSectionId;
  onChange: (section: WordsSectionId) => void;
}

export function WordsSectionSwitch({
  activeSection,
  onChange,
}: WordsSectionSwitchProps) {
  const { t } = useTranslation('words');

  return (
    <div
      className={styles.track}
      role="tablist"
      aria-label={t('myWords.title')}
    >
      <button
        type="button"
        role="tab"
        aria-selected={activeSection === 'words'}
        className={clsx(
          styles.segment,
          activeSection === 'words' && styles.segmentActive,
        )}
        onClick={() => onChange('words')}
      >
        {t('myWords.sections.myWords')}
      </button>

      <button
        type="button"
        role="tab"
        aria-selected={activeSection === 'packs'}
        className={clsx(
          styles.segment,
          activeSection === 'packs' && styles.segmentActive,
        )}
        onClick={() => onChange('packs')}
      >
        {t('myWords.sections.packs')}
      </button>
    </div>
  );
}
