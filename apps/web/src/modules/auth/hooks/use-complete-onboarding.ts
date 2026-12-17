import { useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import {
  useExcludedCardIds,
  useResetCardPacks,
  useSelectedPackIds,
} from '../../card-packs';
import { notify } from '../../notifications';
import {
  getAvailableLanguages,
  useOnboardingDraft,
  useResetOnboardingDraft,
  useSetupProfileMutation,
  userKeys,
} from '../../user';
import { getAuthErrorMessage } from '../helpers';

export function useCompleteOnboarding() {
  const { i18n } = useTranslation('auth');
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const onboardingDraft = useOnboardingDraft();
  const resetOnboardingDraft = useResetOnboardingDraft();
  const setupProfileMutation = useSetupProfileMutation();

  const selectedPackIds = useSelectedPackIds();
  const excludedCardIds = useExcludedCardIds();
  const resetCardPacks = useResetCardPacks();

  const [isSubmitting, setIsSubmitting] = useState(false);

  const completeOnboarding = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const languages = await queryClient.ensureQueryData({
        queryKey: userKeys.availableLanguages(),
        queryFn: getAvailableLanguages,
      });

      const languageByCode = new Map(
        languages.map((lang) => [lang.code.toLowerCase(), lang.id]),
      );

      const nativeLanguageId = languageByCode.get(
        onboardingDraft.nativeLanguage.toLowerCase(),
      );
      const learningLanguageId = languageByCode.get(
        onboardingDraft.learningLanguage.toLowerCase(),
      );

      if (!nativeLanguageId || !learningLanguageId) {
        notify.error('Selected language is not available on the server');
        return;
      }

      const starterPacks =
        selectedPackIds.length > 0
          ? selectedPackIds.map((cardPackId) => ({
              cardPackId,
              ...(excludedCardIds.length > 0 ? { excludedCardIds } : {}),
            }))
          : undefined;

      await setupProfileMutation.mutateAsync({
        username: onboardingDraft.username,
        nativeLanguageId,
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
        uiLocale: i18n.language.slice(0, 2) || 'ru',
        learningLanguage: {
          languageId: learningLanguageId,
          selfAssessed: onboardingDraft.selfAssessedLevel,
          dailyRepeatWordsLimit: onboardingDraft.dailyRepeatWordsLimit,
        },
        userInterests: onboardingDraft.userInterests,
        starterPacks,
      });

      resetOnboardingDraft();
      resetCardPacks();
      navigate('/', { replace: true });
    } catch (error) {
      notify.error(
        getAuthErrorMessage(error, 'Не удалось сохранить настройки профиля'),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    completeOnboarding,
    isSubmitting,
  };
}
