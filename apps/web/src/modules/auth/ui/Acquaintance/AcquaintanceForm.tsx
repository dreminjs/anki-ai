import { useMemo } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { z } from 'zod';
import {
  Input,
  Select,
  globeIcon,
  pencilIcon,
  type SelectOption,
} from '../../../../shared/ui';
import {
  useOnboardingDraft,
  useUpdateOnboardingDraft,
} from '../../../user';
import { AuthFormContainer, AuthFormHeader } from '../AuthForm';
import { AuthSubmitButton } from '../AuthSubmitButton';
import authStyles from '../auth-common.module.css';
import { LanguageList } from './LanguageList';

const NATIVE_LANGUAGE_CODES = ['ru', 'en', 'de', 'es', 'fr'] as const;

interface AcquaintanceFormValues {
  username: string;
  nativeLanguage: string;
  learningLanguage: string;
}

interface AcquaintanceFormProps {
  onSuccess?: () => void;
}

export function AcquaintanceForm({ onSuccess }: AcquaintanceFormProps) {
  const { t } = useTranslation('auth');
  const onboardingDraft = useOnboardingDraft();
  const updateOnboardingDraft = useUpdateOnboardingDraft();

  const schema = useMemo(
    () =>
      z.object({
        username: z.string().trim().min(1, t('form.validation.nameRequired')),
        nativeLanguage: z.string().min(1),
        learningLanguage: z.string().min(1),
      }),
    [t],
  );

  const nativeLanguageOptions: SelectOption[] = useMemo(
    () =>
      NATIVE_LANGUAGE_CODES.map((code) => ({
        value: code,
        label: t(`form.acquaintance.languages.${code}`),
      })),
    [t],
  );

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<AcquaintanceFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      username: onboardingDraft.username,
      nativeLanguage: onboardingDraft.nativeLanguage,
      learningLanguage: onboardingDraft.learningLanguage,
    },
  });

  const selectedLearningLanguage = watch('learningLanguage');

  const onSubmit = (values: AcquaintanceFormValues) => {
    updateOnboardingDraft({
      username: values.username,
      nativeLanguage: values.nativeLanguage,
      learningLanguage: values.learningLanguage,
    });
    onSuccess?.();
  };

  return (
    <AuthFormContainer
      header={
        <AuthFormHeader
          title={t('form.acquaintance.title')}
          subtitle={t('form.acquaintance.subtitle')}
        />
      }
    >
      <form
        className={authStyles.form}
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <Input
          label={t('form.acquaintance.nameLabel')}
          placeholder={t('form.acquaintance.namePlaceholder')}
          hint={t('form.acquaintance.nameHint')}
          autoComplete="given-name"
          rightSlot={<img src={pencilIcon} alt="" width={18} height={18} />}
          error={errors.username?.message}
          {...register('username')}
        />

        <Select
          label={t('form.acquaintance.nativeLanguageLabel')}
          leftSlot={<img src={globeIcon} alt="" width={20} height={20} />}
          options={nativeLanguageOptions}
          {...register('nativeLanguage')}
        />

        <LanguageList
          label={t('form.acquaintance.learningLanguageLabel')}
          value={selectedLearningLanguage}
          onChange={(code) =>
            setValue('learningLanguage', code, {
              shouldDirty: true,
              shouldValidate: true,
            })
          }
        />

        <AuthSubmitButton>
          {t('form.acquaintance.submit')}
        </AuthSubmitButton>
      </form>
    </AuthFormContainer>
  );
}
