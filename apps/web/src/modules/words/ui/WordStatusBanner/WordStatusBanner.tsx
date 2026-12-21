import { useTranslation } from 'react-i18next';
import { GhostMascot } from '../../../home';
import styles from './WordStatusBanner.module.css';

export interface WordStatusBannerProps {
  resolvedWord: string;
  targetLanguageCode: string;
  frequencyLabel: string | null;
  selectedCount: number;
  totalCount: number;
  isFetching: boolean;
  isError: boolean;
  typoSuggestion?: string | null;
  isInvalid: boolean;
  onAcceptTypo: (suggestion: string) => void;
}

export function WordStatusBanner({
  resolvedWord,
  targetLanguageCode,
  frequencyLabel,
  selectedCount,
  totalCount,
  isFetching,
  isError,
  typoSuggestion,
  isInvalid,
  onAcceptTypo,
}: WordStatusBannerProps) {
  const { t } = useTranslation('words');

  return (
    <div className={styles.wrapper}>
      {isFetching && totalCount === 0 && (
        <p className={styles.loadingState}>{t('addWord.loading')}</p>
      )}

      {isError && (
        <p className={styles.errorNote} role="alert">
          {t('addWord.lookupError')}
        </p>
      )}

      {typoSuggestion && (
        <button
          type="button"
          className={styles.typoBanner}
          onClick={() => onAcceptTypo(typoSuggestion)}
        >
          <span>{t('addWord.typoPrefix')}</span>
          <strong lang={targetLanguageCode}>{typoSuggestion} →</strong>
        </button>
      )}

      {isInvalid && (
        <p className={styles.invalidNote}>{t('addWord.invalidHint')}</p>
      )}

      <div className={styles.wordBanner}>
        <div className={styles.wordBannerLeft}>
          <div className={styles.wordHeadingRow}>
            <span className={styles.wordDisplay} lang={targetLanguageCode}>
              {resolvedWord}
            </span>
            {frequencyLabel && (
              <span className={styles.frequencyBadge}>{frequencyLabel}</span>
            )}
          </div>

          {totalCount > 0 && (
            <span className={styles.selectionMeta}>
              {t('addWord.foundCount', {
                selected: selectedCount,
                total: totalCount,
              })}
            </span>
          )}
        </div>

        <GhostMascot size={46} phase={isFetching ? 'writing' : 'idle'} />
      </div>
    </div>
  );
}
