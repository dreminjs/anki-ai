import { useTranslation } from 'react-i18next';
import plusIcon from './plus.svg';
import styles from './WordsPageHeader.module.css';

export interface WordsPageHeaderProps {
  onAddWord: () => void;
}

export function WordsPageHeader({ onAddWord }: WordsPageHeaderProps) {
  const { t } = useTranslation('words');

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{t('myWords.title')}</h1>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.addButton}
          aria-label={t('myWords.emptyCta')}
          title={t('myWords.emptyCta')}
          onClick={onAddWord}
        >
          <img
            src={plusIcon}
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
}
