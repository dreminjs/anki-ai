import { useTranslation } from 'react-i18next';
import styles from './StoriesHeader.module.css';

export function StoriesHeader() {
  const { t } = useTranslation('stories');

  return (
    <header className={styles.header}>
      <h1 className={styles.title}>{t('feed.title')}</h1>
      <p className={styles.subtitle}>{t('feed.subtitle')}</p>
    </header>
  );
}
