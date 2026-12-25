import { useTranslation } from 'react-i18next';
import closeMutedIcon from '../icons/close-muted.svg';
import searchIcon from '../icons/search.svg';
import styles from './CuratedPacksSearchBar.module.css';

export interface CuratedPacksSearchBarProps {
  value: string;
  trimmedQuery: string;
  onChange: (nextValue: string) => void;
  onLookupWord: () => void;
}

export function CuratedPacksSearchBar({
  value,
  trimmedQuery,
  onChange,
  onLookupWord,
}: CuratedPacksSearchBarProps) {
  const { t } = useTranslation('cardPacks');

  return (
    <div className={styles.wrap}>
      <div className={styles.inputBox}>
        <img
          src={searchIcon}
          alt=""
          width={16}
          height={16}
          aria-hidden="true"
          className={styles.searchIcon}
        />
        <input
          type="search"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          placeholder={t('page.searchPlaceholder')}
          aria-label={t('page.searchPlaceholder')}
          className={styles.input}
        />
        {value.length > 0 && (
          <button
            type="button"
            className={styles.clearButton}
            aria-label={t('page.clearSearchAria')}
            onClick={() => onChange('')}
          >
            <img
              src={closeMutedIcon}
              alt=""
              width={14}
              height={14}
              aria-hidden="true"
            />
          </button>
        )}
      </div>

      {trimmedQuery.length > 0 && (
        <button
          type="button"
          className={styles.lookupBridge}
          onClick={onLookupWord}
        >
          <span className={styles.lookupText}>
            {t('page.lookupWordPrompt')}{' '}
            <strong className={styles.lookupQuery}>«{trimmedQuery}»</strong>
          </span>
          <span className={styles.lookupCta}>{t('page.lookupWordAction')}</span>
        </button>
      )}
    </div>
  );
}
