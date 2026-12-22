import { useEffect, useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import clsx from 'clsx';
import type { TCreateUserLanguageDto } from 'types';
import deFlag from '../../../../shared/ui/icons/flags/de.svg';
import esFlag from '../../../../shared/ui/icons/flags/es.svg';
import frFlag from '../../../../shared/ui/icons/flags/fr.svg';
import gbFlag from '../../../../shared/ui/icons/flags/gb.svg';
import ruFlag from '../../../../shared/ui/icons/flags/ru.svg';
import { apiClient } from '../../../infra/api';
import { notify } from '../../../notifications';
import { storiesKeys } from '../../../stories/helpers/stories.keys';
import { studyKeys } from '../../../study/helpers/study.keys';
import type { OnboardingCefrLevel } from '../../../user/models/user.interface';
import { useActiveLanguageStore } from '../../../user/store/active-language.store';
import { wordsKeys } from '../../../words';
import { homeKeys } from '../../helpers/home.keys';
import styles from './AddLanguageModal.module.css';

interface AvailableLanguage {
  id: string;
  code: string;
  name: string;
}

interface CreatedUserLanguage {
  id: string;
  language: AvailableLanguage;
}

const FLAG_BY_CODE: Record<string, string> = {
  en: gbFlag,
  de: deFlag,
  es: esFlag,
  fr: frFlag,
  ru: ruFlag,
};

const CEFR_LEVELS: OnboardingCefrLevel[] = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const DAILY_LIMITS = [5, 10, 15, 20];

export interface AddLanguageModalProps {
  isOpen: boolean;
  existingLanguageIds: ReadonlySet<string>;
  onClose: () => void;
}

export function AddLanguageModal({
  isOpen,
  existingLanguageIds,
  onClose,
}: AddLanguageModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const queryClient = useQueryClient();
  const setActiveLanguage = useActiveLanguageStore((s) => s.setActiveLanguage);

  const [selectedLanguageId, setSelectedLanguageId] = useState<string | null>(
    null,
  );
  const [selectedLevel, setSelectedLevel] = useState<OnboardingCefrLevel>('A2');
  const [dailyLimit, setDailyLimit] = useState<number>(10);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      dialog.close();
    }
  }, [isOpen]);

  const availableQuery = useQuery({
    queryKey: ['user', 'languages', 'available'],
    queryFn: async () => {
      const { data } = await apiClient.get<AvailableLanguage[]>(
        '/user/languages/available',
      );
      return data;
    },
    enabled: isOpen,
  });

  const addableLanguages = (availableQuery.data ?? []).filter(
    (lang) => !existingLanguageIds.has(lang.id),
  );

  useEffect(() => {
    if (!isOpen) return;
    if (
      addableLanguages.length > 0 &&
      !addableLanguages.some((l) => l.id === selectedLanguageId)
    ) {
      setSelectedLanguageId(addableLanguages[0].id);
    }
  }, [isOpen, addableLanguages, selectedLanguageId]);

  const createMutation = useMutation({
    mutationFn: async (dto: TCreateUserLanguageDto) => {
      const { data } = await apiClient.post<CreatedUserLanguage>(
        '/user/languages',
        dto,
      );
      return data;
    },
    onSuccess: (created) => {
      setActiveLanguage({
        userLanguageId: created.id,
        languageCode: created.language.code,
      });
      void queryClient.invalidateQueries({ queryKey: ['user', 'languages'] });
      void queryClient.invalidateQueries({ queryKey: homeKeys.all });
      void queryClient.invalidateQueries({ queryKey: wordsKeys.all });
      void queryClient.invalidateQueries({ queryKey: storiesKeys.all });
      void queryClient.invalidateQueries({ queryKey: studyKeys.all });
      notify.success(`Добавлен язык: ${created.language.name}`);
      onClose();
    },
    onError: () => {
      notify.error('Не удалось добавить язык. Попробуй ещё раз.');
    },
  });

  const handleSubmit = () => {
    if (!selectedLanguageId || createMutation.isPending) return;
    createMutation.mutate({
      languageId: selectedLanguageId,
      selfAssessed: selectedLevel,
      dailyRepeatWordsLimit: dailyLimit,
    });
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="add-language-title"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
    >
      <div className={styles.header}>
        <h2 id="add-language-title" className={styles.title}>
          Новый язык
        </h2>
        <button
          type="button"
          className={styles.closeButton}
          aria-label="Закрыть"
          onClick={onClose}
        >
          ×
        </button>
      </div>

      <div className={styles.body}>
        <div className={styles.field}>
          <span className={styles.label}>Изучаемый язык</span>
          {availableQuery.isPending ? (
            <p className={styles.hint}>Загружаем доступные языки…</p>
          ) : addableLanguages.length === 0 ? (
            <p className={styles.hint}>Все доступные языки уже добавлены.</p>
          ) : (
            <div className={styles.languageGrid}>
              {addableLanguages.map((lang) => {
                const isActive = lang.id === selectedLanguageId;
                const flagSrc = FLAG_BY_CODE[lang.code] ?? gbFlag;
                return (
                  <button
                    key={lang.id}
                    type="button"
                    className={clsx(
                      styles.languageOption,
                      isActive && styles.languageOptionActive,
                    )}
                    aria-pressed={isActive}
                    onClick={() => setSelectedLanguageId(lang.id)}
                  >
                    <img
                      src={flagSrc}
                      alt=""
                      width={20}
                      height={14}
                      aria-hidden="true"
                      className={styles.flag}
                    />
                    <span>{lang.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Текущий уровень</span>
          <div className={styles.pillRow}>
            {CEFR_LEVELS.map((level) => (
              <button
                key={level}
                type="button"
                className={clsx(
                  styles.pill,
                  level === selectedLevel && styles.pillActive,
                )}
                aria-pressed={level === selectedLevel}
                onClick={() => setSelectedLevel(level)}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>Минимум слов в день</span>
          <div className={styles.pillRow}>
            {DAILY_LIMITS.map((limit) => (
              <button
                key={limit}
                type="button"
                className={clsx(
                  styles.pill,
                  limit === dailyLimit && styles.pillActive,
                )}
                aria-pressed={limit === dailyLimit}
                onClick={() => setDailyLimit(limit)}
              >
                {limit}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className={styles.submitButton}
          disabled={
            !selectedLanguageId ||
            addableLanguages.length === 0 ||
            createMutation.isPending
          }
          aria-busy={createMutation.isPending || undefined}
          onClick={handleSubmit}
        >
          {createMutation.isPending && (
            <span className={styles.spinner} aria-hidden="true" />
          )}
          <span>Добавить и переключиться</span>
        </button>
      </div>
    </dialog>
  );
}
