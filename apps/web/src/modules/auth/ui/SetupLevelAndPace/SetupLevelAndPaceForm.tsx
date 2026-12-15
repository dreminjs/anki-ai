import { useState, type FormEvent } from 'react';
import { useTranslation } from 'react-i18next';
import {
  useOnboardingDraft,
  useUpdateOnboardingDraft,
  type OnboardingCefrLevel,
} from '../../../user';
import { AuthFormContainer, AuthFormHeader } from '../AuthForm';
import authStyles from '../auth-common.module.css';
import { LevelList } from './LevelList';
import { PaceList } from './PaceList';
import styles from './SetupLevelAndPace.module.css';

interface SetupLevelAndPaceFormProps {
  onSuccess?: () => void;
}

export function SetupLevelAndPaceForm({
  onSuccess,
}: SetupLevelAndPaceFormProps) {
  const { t } = useTranslation('auth');
  const onboardingDraft = useOnboardingDraft();
  const updateOnboardingDraft = useUpdateOnboardingDraft();

  const [level, setLevel] = useState<OnboardingCefrLevel>(
    onboardingDraft.selfAssessedLevel,
  );
  const [dailyLimit, setDailyLimit] = useState<number>(
    onboardingDraft.dailyRepeatWordsLimit,
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    updateOnboardingDraft({
      selfAssessedLevel: level,
      dailyRepeatWordsLimit: dailyLimit,
    });
    onSuccess?.();
  };

  return (
    <AuthFormContainer
      header={
        <AuthFormHeader
          title={t('form.levelAndPace.title')}
          subtitle={t('form.levelAndPace.subtitle')}
        />
      }
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <LevelList value={level} onChange={setLevel} />
        <PaceList value={dailyLimit} onChange={setDailyLimit} />

        <button type="submit" className={authStyles.submitButton}>
          {t('form.levelAndPace.submit')}
        </button>
      </form>
    </AuthFormContainer>
  );
}
