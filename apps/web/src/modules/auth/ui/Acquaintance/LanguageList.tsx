import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Grid,
  flagDeIcon,
  flagEsIcon,
  flagFrIcon,
  flagGbIcon,
} from '../../../../shared/ui';
import { LanguageCard } from './LanguageCard';
import styles from './AcquaintanceForm.module.css';

export interface LearningLanguageItem {
  code: 'en' | 'de' | 'es' | 'fr';
  icon: ReactNode;
}

const LEARNING_LANGUAGES: LearningLanguageItem[] = [
  { code: 'en', icon: <img src={flagGbIcon} alt="" width={28} height={20} /> },
  { code: 'de', icon: <img src={flagDeIcon} alt="" width={28} height={20} /> },
  { code: 'es', icon: <img src={flagEsIcon} alt="" width={28} height={20} /> },
  { code: 'fr', icon: <img src={flagFrIcon} alt="" width={28} height={20} /> },
];

export interface LanguageListProps {
  label: string;
  value: string;
  onChange: (code: LearningLanguageItem['code']) => void;
  items?: LearningLanguageItem[];
}

export function LanguageList({
  label,
  value,
  onChange,
  items = LEARNING_LANGUAGES,
}: LanguageListProps) {
  const { t } = useTranslation('auth');

  return (
    <div className={styles.section}>
      <span className={styles.sectionLabel}>{label}</span>
      <Grid columns={2} gap="md" role="radiogroup" aria-label={label}>
        {items.map((lang) => (
          <LanguageCard
            key={lang.code}
            icon={lang.icon}
            label={t(`form.acquaintance.languages.${lang.code}`)}
            selected={value === lang.code}
            onSelect={() => onChange(lang.code)}
          />
        ))}
      </Grid>
    </div>
  );
}
