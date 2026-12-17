import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { NavLink } from 'react-router';
import type { HomeTabId } from '../../models/home.interface';
import styles from './BottomTabBar.module.css';

interface TabConfig {
  id: HomeTabId;
  to: string;
  end?: boolean;
}

const TABS: readonly TabConfig[] = [
  { id: 'today', to: '/', end: true },
  { id: 'read', to: '/read' },
  { id: 'words', to: '/words' },
  { id: 'practice', to: '/practice' },
];

function TabIcon({ id, active }: { id: HomeTabId; active: boolean }) {
  switch (id) {
    case 'today':
      return (
        <svg
          width="21"
          height="21"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="3.5"
            y="4.5"
            width="15"
            height="14"
            rx="2.6"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M3.5 8.5H18.5"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          {active && (
            <path
              d="M4.2 5.2H17.8V8.2H4.2V5.2Z"
              fill="currentColor"
            />
          )}
          <path
            d="M7.5 2.75V5.5M14.5 2.75V5.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'read':
      return (
        <svg
          width="21"
          height="21"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M11 5.5C9.5 4.4 7.2 4 4.5 4.2C3.95 4.25 3.5 4.7 3.5 5.25V16.2C3.5 16.8 4 17.25 4.6 17.2C7.2 17 9.5 17.4 11 18.5M11 5.5C12.5 4.4 14.8 4 17.5 4.2C18.05 4.25 18.5 4.7 18.5 5.25V16.2C18.5 16.8 18 17.25 17.4 17.2C14.8 17 12.5 17.4 11 18.5M11 5.5V18.5"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'words':
      return (
        <svg
          width="21"
          height="21"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="4"
            y="6"
            width="10"
            height="13"
            rx="2.2"
            transform="rotate(-11 4 6)"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <rect
            x="8.5"
            y="4"
            width="10"
            height="13"
            rx="2.2"
            fill="var(--color-surface-container-lowest)"
            stroke="currentColor"
            strokeWidth="1.65"
          />
        </svg>
      );

    case 'practice':
      return (
        <svg
          width="21"
          height="21"
          viewBox="0 0 22 22"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 5.5C4 4.67 4.67 4 5.5 4H13.5C14.33 4 15 4.67 15 5.5V11C15 11.83 14.33 12.5 13.5 12.5H8L4.8 15V12.5H5.5C4.67 12.5 4 11.83 4 11V5.5Z"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <path
            d="M15 8.5H16.8C17.63 8.5 18.3 9.17 18.3 10V14.5C18.3 15.33 17.63 16 16.8 16H16.5V18.2L13.8 16H11.2C10.5 16 9.9 15.5 9.75 14.8"
            stroke="currentColor"
            strokeWidth="1.65"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function BottomTabBar() {
  const { t } = useTranslation('home');

  return (
    <nav className={styles.navBar} aria-label={t('nav.ariaLabel')}>
      <div className={styles.inner}>
        {TABS.map((tab) => (
          <NavLink
            key={tab.id}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) =>
              clsx(styles.tabLink, isActive && styles.tabLinkActive)
            }
          >
            {({ isActive }) => (
              <>
                <TabIcon id={tab.id} active={isActive} />
                <span className={styles.tabLabel}>{t(`nav.${tab.id}`)}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
