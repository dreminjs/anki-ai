import { useTranslation } from 'react-i18next';
import { Outlet, useNavigate } from 'react-router';
import { usePrefetchInterests } from '../../interests';
import { BackButton } from './ConfirmEmail/BackButton';

export function OnboardingLayout() {
  const { t } = useTranslation('auth');
  const navigate = useNavigate();

  usePrefetchInterests();

  return (
    <>
      <BackButton
        ariaLabel={t('form.backAriaLabel')}
        onClick={() => navigate(-1)}
      />
      <Outlet />
    </>
  );
}
