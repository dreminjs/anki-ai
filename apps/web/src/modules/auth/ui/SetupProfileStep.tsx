import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useResetUser } from '../../user';
import {
  AuthFormContainer,
  AuthFormHeader,
  authFormStyles as styles,
} from './AuthForm';
import commonStyles from './auth-common.module.css';
import { RegistrationSteps } from './RegistrationSteps';

export function SetupProfileStep() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();
  const resetUser = useResetUser();

  const handleRestart = () => {
    resetUser();
    navigate('/register');
  };

  return (
    <AuthFormContainer
      topSlot={<RegistrationSteps total={3} current={0} />}
      header={
        <AuthFormHeader
          title={t('form.setupTitle')}
          subtitle={t('form.setupSubtitle')}
        />
      }
    >
      <div className={styles.actions}>
        <button
          type="button"
          className={commonStyles.submitButton}
          onClick={() => navigate('/')}
        >
          {t('form.setupBackHome')}
        </button>
        <button
          type="button"
          className={commonStyles.secondaryButton}
          onClick={handleRestart}
        >
          {t('form.restartRegister')}
        </button>
      </div>
    </AuthFormContainer>
  );
}
