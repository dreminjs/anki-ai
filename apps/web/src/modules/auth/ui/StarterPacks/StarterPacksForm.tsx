import { useMemo, type FormEvent } from 'react';
import clsx from 'clsx';
import { useTranslation } from 'react-i18next';
import {
  useGetCardPacksQuery,
  useSelectedPackIds,
  useTogglePackId,
} from '../../../card-packs';
import { useOnboardingDraft } from '../../../user';
import { AuthFormContainer, AuthFormHeader } from '../AuthForm';
import authStyles from '../auth-common.module.css';
import { StarterPacksSkeleton } from './StarterPacksSkeleton';
import styles from './StarterPacksForm.module.css';

const STARTER_PACKS_LIMIT = 5;

export interface StarterPacksFormProps {
  onSuccess?: (selectedPackIds: string[]) => void;
}

export function StarterPacksForm({ onSuccess }: StarterPacksFormProps) {
  const { t, i18n } = useTranslation('auth');
  const onboardingDraft = useOnboardingDraft();
  const selectedPackIds = useSelectedPackIds();
  const togglePackId = useTogglePackId();

  const interestIds = onboardingDraft.userInterests;

  const {
    data: packs,
    isLoading,
    isError,
    refetch,
  } = useGetCardPacksQuery(
    {
      interestIds,
      limit: STARTER_PACKS_LIMIT,
    },
    interestIds.length > 0,
  );

  const selectedPackIdsSet = useMemo(
    () => new Set(selectedPackIds),
    [selectedPackIds],
  );

  const locale = i18n.language.slice(0, 2);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    onSuccess?.(selectedPackIds);
  };

  return (
    <AuthFormContainer
      header={
        <AuthFormHeader
          title={t('form.starterPacks.title')}
          subtitle={t('form.starterPacks.subtitle')}
        />
      }
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        {isLoading && <StarterPacksSkeleton />}

        {isError && (
          <div className={styles.stateBox}>
            <span>{t('form.starterPacks.error')}</span>
            <button
              type="button"
              className={authStyles.secondaryButton}
              onClick={() => refetch()}
            >
              {t('form.starterPacks.retry')}
            </button>
          </div>
        )}

        {!isLoading && !isError && (!packs || packs.length === 0) && (
          <div className={styles.stateBox}>{t('form.starterPacks.empty')}</div>
        )}

        {!isLoading && !isError && packs && packs.length > 0 && (
          <div className={styles.list}>
            {packs.map((pack) => {
              const selected = selectedPackIdsSet.has(pack.id);
              const title =
                pack.name[locale] ?? pack.name.ru ?? pack.name.en ?? pack.key;

              return (
                <button
                  key={pack.id}
                  type="button"
                  aria-pressed={selected}
                  className={clsx(
                    styles.packCard,
                    selected && styles.packCardSelected,
                  )}
                  onClick={() => togglePackId(pack.id)}
                >
                  <span className={styles.packTitle}>{title}</span>
                  <span className={styles.packMeta}>
                    <span className={styles.levelBadge}>{pack.level}</span>
                    <span>
                      {t('form.starterPacks.wordsCount', {
                        count: pack.wordsCount,
                      })}
                    </span>
                    <span>{pack.interest.name}</span>
                  </span>
                  {selected && (
                    <span className={styles.checkBadge} aria-hidden="true">
                      ✓
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        <button type="submit" className={authStyles.submitButton}>
          {t('form.starterPacks.submit')}
        </button>
      </form>
    </AuthFormContainer>
  );
}
