import type { FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { RetryBox } from '../../../../shared/ui';
import {
  CardPackList,
  useGetCardPacksQuery,
  useSelectedPackIds,
  useSelectedPackIdsSet,
  useTogglePackId,
} from '../../../card-packs';
import { useOnboardingDraft } from '../../../user';
import { AuthFormContainer, AuthFormHeader } from '../AuthForm';
import { AuthSubmitButton } from '../AuthSubmitButton';
import { StarterPacksSkeleton } from './StarterPacksSkeleton';
import styles from './StarterPacksForm.module.css';

const STARTER_PACKS_LIMIT = 5;

export interface StarterPacksFormProps {
  isSubmitting?: boolean;
  onOpenPack?: (packId: string) => void;
  onSuccess?: (selectedPackIds: string[]) => void;
}

  export function StarterPacksForm({
    isSubmitting = false,
    onOpenPack,
    onSuccess,
  }: StarterPacksFormProps) {
    const { t, i18n } = useTranslation('auth');
    const onboardingDraft = useOnboardingDraft();
    const selectedPackIds = useSelectedPackIds();
    const selectedPackIdsSet = useSelectedPackIdsSet();
    const togglePackId = useTogglePackId();

    const interestIds = onboardingDraft.userInterests;

    const {
      data: packs,
      isLoading,
      isError,
      isFetching,
      refetch,
    } = useGetCardPacksQuery(
      {
        interestIds,
        languageCode: onboardingDraft.learningLanguage,
        sortBy: 'category',
        limit: STARTER_PACKS_LIMIT,
      },
      interestIds.length > 0,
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
            <RetryBox
              message={t('form.starterPacks.error')}
              retryLabel={t('form.starterPacks.retry')}
              isRetrying={isFetching}
              onRetry={() => refetch()}
            />
          )}

          {!isLoading && !isError && (!packs || packs.length === 0) && (
            <div className={styles.stateBox}>{t('form.starterPacks.empty')}</div>
          )}

          {!isLoading && !isError && packs && packs.length > 0 && (
            <CardPackList
              packs={packs}
              locale={locale}
              selectedPackIds={selectedPackIdsSet}
              formatWordsCount={(count) =>
                t('form.starterPacks.wordsCount', { count })
              }
              openPackLabel={t('form.starterPacks.openPack')}
              onToggle={togglePackId}
              onOpenPack={onOpenPack}
            />
          )}

          <AuthSubmitButton disabled={isSubmitting}>
            {t('form.starterPacks.submit')}
          </AuthSubmitButton>
        </form>
      </AuthFormContainer>
    );
  }
