import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { type AppLocale } from '../../../modules/infra/i18n/i18n';
import deFlag from '../icons/flags/de.svg';
import gbFlag from '../icons/flags/gb.svg';
import ruFlag from '../icons/flags/ru.svg';
import styles from './LocaleSwitcher.module.css';

interface LocaleOption {
  code: AppLocale;
  label: string;
  flag: string;
  name: string;
}

const LOCALE_OPTIONS: LocaleOption[] = [
  { code: 'ru', label: 'RU', flag: ruFlag, name: 'Русский' },
  { code: 'en', label: 'EN', flag: gbFlag, name: 'English' },
  { code: 'de', label: 'DE', flag: deFlag, name: 'Deutsch' },
];

export interface LocaleSwitcherProps {
  className?: string;
}

export function LocaleSwitcher({ className }: LocaleSwitcherProps) {
  const { i18n } = useTranslation();
  const rawLang = (i18n.resolvedLanguage ?? i18n.language ?? 'ru').slice(0, 2);
  const activeLocale: AppLocale =
    rawLang === 'en' || rawLang === 'de' ? rawLang : 'ru';

  const handleSelect = (locale: AppLocale) => {
    if (locale === activeLocale) return;
    void i18n.changeLanguage(locale);
  };

  return (
    <div
      className={clsx(styles.switcher, className)}
      role="group"
      aria-label="Interface language"
    >
      {LOCALE_OPTIONS.map((option) => {
        const isActive = option.code === activeLocale;
        return (
          <button
            key={option.code}
            type="button"
            className={clsx(styles.option, isActive && styles.optionActive)}
            aria-pressed={isActive}
            aria-label={option.name}
            title={option.name}
            onClick={() => handleSelect(option.code)}
          >
            <img
              src={option.flag}
              alt=""
              width={14}
              height={10}
              aria-hidden="true"
              className={styles.flag}
            />
            <span>{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
