import { useMemo, useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useGetInterestsQuery,
  type InterestGroup,
} from '../../../interests';
import {
  useOnboardingDraft,
  useUpdateOnboardingDraft,
} from '../../../user';
import { AuthFormContainer, AuthFormHeader } from '../AuthForm';
import authStyles from '../auth-common.module.css';
import { InterestsList } from './InterestsList';
import { InterestsSkeleton } from './InterestsSkeleton';
import styles from './InterestsForm.module.css';

const MIN_INTERESTS = 3;
const MAX_INTERESTS = 10;

export interface InterestsFormProps {
  onSuccess?: (selectedIds: string[]) => void;
}

export function InterestsForm({ onSuccess }: InterestsFormProps) {
  const { t } = useTranslation('auth');
  const onboardingDraft = useOnboardingDraft();
  const updateOnboardingDraft = useUpdateOnboardingDraft();
  const { data: interests, isLoading, isError, refetch } = useGetInterestsQuery();

  const [selectedIds, setSelectedIds] = useState<string[]>(
    () => onboardingDraft?.userInterests ?? [],
  );

  const groups = useMemo<InterestGroup[]>(() => {
    if (!interests?.length) return [];

    const byCategory = new Map<string, InterestGroup>();
    for (const interest of interests) {
      const catId = interest.interestCategory.id;
      const existing = byCategory.get(catId);
      if (existing) {
        existing.interests.push(interest);
      } else {
        byCategory.set(catId, {
          category: interest.interestCategory,
          interests: [interest],
        });
      }
    }

    return Array.from(byCategory.values());
  }, [interests]);

  const availableIds = useMemo(
    () => new Set((interests ?? []).map((item) => item.id)),
    [interests],
  );

  const activeSelectedIds = useMemo(
    () =>
      availableIds.size > 0
        ? selectedIds.filter((id) => availableIds.has(id))
        : selectedIds,
    [availableIds, selectedIds],
  );

  const activeSelectedIdsSet = useMemo(
    () => new Set(activeSelectedIds),
    [activeSelectedIds],
  );

  const isMaxReached = activeSelectedIds.length >= MAX_INTERESTS;
  const canSubmit =
    activeSelectedIds.length >= MIN_INTERESTS &&
    activeSelectedIds.length <= MAX_INTERESTS;

  const handleToggle = (id: string) => {
    setSelectedIds((prev) => {
      const current =
        availableIds.size > 0 ? prev.filter((item) => availableIds.has(item)) : prev;

      if (current.includes(id)) {
        return current.filter((item) => item !== id);
      }
      if (current.length >= MAX_INTERESTS) {
        return current;
      }
      return [...current, id];
    });
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!canSubmit) return;
    updateOnboardingDraft({ userInterests: activeSelectedIds });
    onSuccess?.(activeSelectedIds);
  };

  return (
    <AuthFormContainer
      header={
        <AuthFormHeader
          title={t('form.interests.title')}
          subtitle={t('form.interests.subtitle')}
        />
      }
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <p className={styles.pickHint}>
          {t('form.interests.pickHint', {
            min: MIN_INTERESTS,
            max: MAX_INTERESTS,
          })}
        </p>

        {isLoading && <InterestsSkeleton />}

        {isError && (
          <div className={styles.stateBox}>
            <span>{t('form.interests.error')}</span>
            <button
              type="button"
              className={authStyles.secondaryButton}
              onClick={() => refetch()}
            >
              {t('form.interests.retry')}
            </button>
          </div>
        )}

        {!isLoading && !isError && groups.length === 0 && (
          <div className={styles.stateBox}>{t('form.interests.empty')}</div>
        )}

        {!isLoading && !isError && groups.length > 0 && (
          <InterestsList
            groups={groups}
            selectedIds={activeSelectedIdsSet}
            isMaxReached={isMaxReached}
            onToggle={handleToggle}
          />
        )}

        <button
          type="submit"
          className={authStyles.submitButton}
          disabled={!canSubmit}
        >
          {t('form.interests.submit')}
        </button>
      </form>
    </AuthFormContainer>
  );
}
