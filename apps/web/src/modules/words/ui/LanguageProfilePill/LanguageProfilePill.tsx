import { useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { notify } from '../../../notifications';
import { DEFAULT_TARGET_LANGUAGES } from '../../helpers/words.mock';
import styles from './LanguageProfilePill.module.css';

export interface LanguageProfilePillProps {
  value: string;
  onChange: (languageCode: string) => void;
}

export function LanguageProfilePill({
  value,
  onChange,
}: LanguageProfilePillProps) {
  const { t } = useTranslation('words');
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeLang =
    DEFAULT_TARGET_LANGUAGES.find((lang) => lang.code === value) ??
    DEFAULT_TARGET_LANGUAGES[0];

  useEffect(() => {
    if (!isOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={styles.wrapper}>
      <button
        type="button"
        className={styles.pill}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-label={t('addWord.languageSwitcherAria')}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span>{activeLang.shortLabel}</span>
        <svg
          width="13"
          height="13"
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className={clsx(styles.chevron, isOpen && styles.chevronOpen)}
        >
          <path
            d="M4 6L8 10L12 6"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {isOpen && (
        <div role="listbox" className={styles.menu}>
          {DEFAULT_TARGET_LANGUAGES.map((lang) => {
            const isSelected = lang.code === value;
            return (
              <button
                key={lang.code}
                type="button"
                role="option"
                aria-selected={isSelected}
                className={clsx(
                  styles.menuItem,
                  isSelected && styles.menuItemActive,
                )}
                onClick={() => {
                  onChange(lang.code);
                  setIsOpen(false);
                }}
              >
                <span>{lang.label}</span>
                <span className={styles.shortCode}>{lang.shortLabel}</span>
              </button>
            );
          })}

          <div className={styles.divider} />

          <button
            type="button"
            className={styles.addLanguageButton}
            onClick={() => {
              setIsOpen(false);
              notify.info(t('addWord.addLanguageSoonToast'));
            }}
          >
            {t('addWord.addLanguageOption')}
          </button>
        </div>
      )}
    </div>
  );
}
