import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import { GhostMascot } from '../ui/GhostMascot';
import styles from './SectionPlaceholderPage.module.css';

export interface SectionPlaceholderPageProps {
  titleKey:
    | 'nav.read'
    | 'nav.words'
    | 'nav.practice'
    | 'placeholders.analyticsTitle';
}

export function SectionPlaceholderPage({
  titleKey,
}: SectionPlaceholderPageProps) {
  const { t } = useTranslation('home');

  return (
    <main className={styles.wrapper}>
      <GhostMascot size={82} />
      <h1 className={styles.title}>{t(titleKey)}</h1>
      <p className={styles.description}>{t('placeholders.sectionSoon')}</p>
      <Link to="/" className={styles.backLink}>
        {t('placeholders.backToday')}
      </Link>
    </main>
  );
}
