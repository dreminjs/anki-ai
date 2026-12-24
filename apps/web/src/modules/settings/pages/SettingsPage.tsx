import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { chevronRightIcon, Grid } from '../../../shared/ui';
import { LocaleSwitcher } from '../../../shared/ui/LocaleSwitcher';
import styles from './SettingsPage.module.css';

export function SettingsPage() {
  const { t } = useTranslation('home');
  const navigate = useNavigate();

  return (
    <Grid as="main" columns={1} gap="md" className={styles.page}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          aria-label={t('settings.backAriaLabel')}
          onClick={() => void navigate(-1)}
        >
          <img
            src={chevronRightIcon}
            alt=""
            width={18}
            height={18}
            aria-hidden="true"
            className={styles.backIcon}
          />
        </button>
        <h1 className={styles.title}>{t('settings.title')}</h1>
      </header>

      <section className={styles.card}>
        <div className={styles.sectionHeader}>
          <h2 className={styles.sectionTitle}>
            {t('settings.interfaceLanguageTitle')}
          </h2>
          <p className={styles.sectionDescription}>
            {t('settings.interfaceLanguageDescription')}
          </p>
        </div>

        <div className={styles.controlRow}>
          <LocaleSwitcher />
        </div>
      </section>
    </Grid>
  );
}
