import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import type { UserWordStatusFilter } from '../../models/words.interface';
import styles from './WordsStatusTabs.module.css';

const TAB_ORDER: UserWordStatusFilter[] = ['ALL', 'NEW', 'LEARNING', 'REVIEW'];

export interface WordsStatusTabsProps {
  activeStatus: UserWordStatusFilter;
  counts: Record<UserWordStatusFilter, number>;
  onChange: (status: UserWordStatusFilter) => void;
}

export function WordsStatusTabs({
  activeStatus,
  counts,
  onChange,
}: WordsStatusTabsProps) {
  const { t } = useTranslation('words');

  return (
    <div className={styles.tabs} role="tablist">
      {TAB_ORDER.map((status) => {
        const isActive = activeStatus === status;
        const count = counts[status];

        return (
          <button
            key={status}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={clsx(styles.tab, isActive && styles.tabActive)}
            onClick={() => onChange(status)}
          >
            <span>{t(`myWords.tabs.${status}`)}</span>
            {count > 0 && (
              <span className={styles.count}>{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
