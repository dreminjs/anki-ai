import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useGetMeQuery } from '../../user';
import { getAccessToken } from '../../infra/api';
import { AddWordForm } from '../ui';
import styles from './AddWordPage.module.css';

export function AddWordPage() {
  const { t } = useTranslation('words');
  const navigate = useNavigate();
  const hasToken = Boolean(getAccessToken());
  const { data: user } = useGetMeQuery({ enabled: hasToken });

  const nativeLanguageCode = user?.userInfo?.nativeLanguage?.code ?? 'ru';

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <button
          type="button"
          className={styles.backButton}
          aria-label={t('addWord.backAriaLabel')}
          onClick={() => navigate(-1)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M12.5 4.5L7 10L12.5 15.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>

        <div className={styles.headerCopy}>
          <span className={styles.eyebrow}>{t('addWord.eyebrow')}</span>
          <h1 className={styles.title}>{t('addWord.title')}</h1>
        </div>
      </header>

      <main className={styles.card}>
        <p className={styles.subtitle}>{t('addWord.subtitle')}</p>
        <AddWordForm nativeLanguageCode={nativeLanguageCode} />
      </main>
    </div>
  );
}
