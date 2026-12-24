import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import deFlag from '../../../../shared/ui/icons/flags/de.svg';
import esFlag from '../../../../shared/ui/icons/flags/es.svg';
import frFlag from '../../../../shared/ui/icons/flags/fr.svg';
import gbFlag from '../../../../shared/ui/icons/flags/gb.svg';
import { apiClient } from '../../../infra/api';
import { storiesKeys } from '../../../stories/helpers/stories.keys';
import { studyKeys } from '../../../study/helpers/study.keys';
import { useActiveLanguageStore } from '../../../user/store/active-language.store';
import { wordsKeys } from '../../../words';
import { homeKeys } from '../../helpers/home.keys';
import { AddLanguageModal } from './AddLanguageModal';
import settingsIcon from './settings.svg';
import styles from './SettingsMenu.module.css';

interface UserLanguageProfile {
  id: string;
  selfReportedLevel: string;
  assessedLevel?: string | null;
  levelConfidence?: 'UNVERIFIED' | 'PROVISIONAL' | 'CONFIRMED';
  language: {
    id: string;
    code: string;
    name: string;
  };
}

const FLAG_BY_CODE: Record<string, string> = {
  en: gbFlag,
  de: deFlag,
  es: esFlag,
  fr: frFlag,
};

export interface SettingsMenuProps {
  onOpenProfile?: () => void;
}

export function SettingsMenu({ onOpenProfile }: SettingsMenuProps) {
  const { t } = useTranslation('home');
  const [isOpen, setIsOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const activeUserLanguageId = useActiveLanguageStore(
    (s) => s.activeUserLanguageId,
  );
  const setActiveLanguage = useActiveLanguageStore((s) => s.setActiveLanguage);

  const languagesQuery = useQuery({
    queryKey: ['user', 'languages'],
    queryFn: async () => {
      const { data } = await apiClient.get<UserLanguageProfile[]>(
        '/user/languages',
      );
      return data;
    },
    enabled: isOpen,
  });

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const profiles = languagesQuery.data ?? [];
  const existingLanguageIds = new Set(profiles.map((p) => p.language.id));
  const effectiveActiveId = activeUserLanguageId ?? profiles[0]?.id ?? null;

  const handleSelectLanguage = (profile: UserLanguageProfile) => {
    setActiveLanguage({
      userLanguageId: profile.id,
      languageCode: profile.language.code,
    });
    setIsOpen(false);

    void queryClient.invalidateQueries({ queryKey: homeKeys.all });
    void queryClient.invalidateQueries({ queryKey: ['progress'] });
    void queryClient.invalidateQueries({ queryKey: wordsKeys.all });
    void queryClient.invalidateQueries({ queryKey: storiesKeys.all });
    void queryClient.invalidateQueries({ queryKey: studyKeys.all });
  };

  return (
    <div ref={wrapperRef} className={styles.wrapper}>
      <button
        type="button"
        className={clsx(styles.gearButton, isOpen && styles.gearButtonActive)}
        aria-label="Настройки и смена языка"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <img
          src={settingsIcon}
          alt=""
          width={19}
          height={19}
          aria-hidden="true"
          className={styles.gearIcon}
        />
      </button>

      {isOpen && (
        <div className={styles.dropdown} role="menu">
          <div className={styles.section}>
            <p className={styles.sectionLabel}>Изучаемый язык</p>
            {languagesQuery.isPending ? (
              <p className={styles.emptyHint}>Загружаем языки…</p>
            ) : profiles.length === 0 ? (
              <p className={styles.emptyHint}>Нет подключённых языков</p>
            ) : (
              profiles.map((profile) => {
                const isActive = profile.id === effectiveActiveId;
                const flagSrc = FLAG_BY_CODE[profile.language.code] ?? gbFlag;
                return (
                  <button
                    key={profile.id}
                    type="button"
                    role="menuitemradio"
                    aria-checked={isActive}
                    className={clsx(
                      styles.languageItem,
                      isActive && styles.languageItemActive,
                    )}
                    onClick={() => handleSelectLanguage(profile)}
                  >
                    <span className={styles.languageLeft}>
                      <img
                        src={flagSrc}
                        alt=""
                        width={18}
                        height={13}
                        aria-hidden="true"
                        className={styles.flag}
                      />
                      <span>{profile.language.name}</span>
                    </span>
                    <span className={styles.levelBadge}>
                      {profile.assessedLevel ?? profile.selfReportedLevel}
                    </span>
                  </button>
                );
              })
            )}

            <button
              type="button"
              role="menuitem"
              className={styles.addLanguageButton}
              onClick={() => {
                setIsOpen(false);
                setIsAddModalOpen(true);
              }}
            >
              <span aria-hidden="true">+</span>
              <span>Добавить язык</span>
            </button>
          </div>

          <div className={styles.divider} />

          <button
            type="button"
            role="menuitem"
            className={styles.profileLink}
            onClick={() => {
              setIsOpen(false);
              (onOpenProfile ?? (() => void navigate('/analytics')))();
            }}
          >
            <span>Аналитика и профиль</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            role="menuitem"
            className={styles.profileLink}
            onClick={() => {
              setIsOpen(false);
              void navigate('/settings');
            }}
          >
            <span>{t('settings.menuLink')}</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>
      )}

      <AddLanguageModal
        isOpen={isAddModalOpen}
        existingLanguageIds={existingLanguageIds}
        onClose={() => setIsAddModalOpen(false)}
      />
    </div>
  );
}
