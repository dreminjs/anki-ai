import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import searchIcon from './search.svg';
import styles from './WordSearchInput.module.css';

export interface WordSearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  debounceMs?: number;
  autoFocus?: boolean;
}

export function WordSearchInput({
  value,
  onChange,
  placeholder,
  debounceMs = 350,
  autoFocus = true,
}: WordSearchInputProps) {
  const { t } = useTranslation('words');
  const [draft, setDraft] = useState(value);
  const timerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    clearTimer();
    setDraft(value);
  }, [value]);

  useEffect(() => clearTimer, []);

  const handleInputChange = (nextValue: string) => {
    setDraft(nextValue);
    clearTimer();

    if (!nextValue.trim()) {
      onChange('');
      return;
    }

    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      onChange(nextValue);
    }, debounceMs);
  };

  const handleClear = () => {
    clearTimer();
    setDraft('');
    onChange('');
  };

  return (
    <div className={styles.searchBar}>
      <img
        src={searchIcon}
        alt=""
        width={18}
        height={18}
        aria-hidden="true"
        className={styles.searchIcon}
      />

      <input
        type="text"
        value={draft}
        autoFocus={autoFocus}
        placeholder={placeholder ?? t('addWord.searchPlaceholder')}
        className={styles.searchInput}
        onChange={(event) => handleInputChange(event.target.value)}
      />

      {draft.length > 0 && (
        <button
          type="button"
          className={styles.clearButton}
          aria-label={t('addWord.clearAriaLabel')}
          onClick={handleClear}
        >
          <svg width="16" height="16" viewBox="0 0 20 20" fill="none">
            <path
              d="M5.5 5.5L14.5 14.5M14.5 5.5L5.5 14.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
          </svg>
        </button>
      )}
    </div>
  );
}
