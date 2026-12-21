import type { TFunction } from 'i18next';
import { pluralizeRu } from '../../home';

interface FormatSubmitLabelParams {
  count: number;
  isSubmitting: boolean;
  locale: string;
  t: TFunction<'words'>;
}

export function formatSubmitLabel({
  count,
  isSubmitting,
  locale,
  t,
}: FormatSubmitLabelParams): string {
  if (isSubmitting) return t('addWord.submitting');
  if (count === 0) return t('addWord.submitEmpty');
  if (count === 1) return t('addWord.submitOne');

  const wordForm = locale.startsWith('ru')
    ? pluralizeRu(count, ['карточку', 'карточки', 'карточек'])
    : 'cards';

  return t('addWord.submitMany', { count, wordForm });
}
