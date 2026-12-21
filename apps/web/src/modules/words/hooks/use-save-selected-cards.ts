import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { notify } from '../../notifications';
import { buildCardsPayload } from '../helpers/build-cards-payload';
import { formatSubmitLabel } from '../helpers/format-submit-label';
import type { WordMeaningOption } from '../models/words.interface';
import { useAddCardMutation } from '../queries/use-add-card.mutation';
import { useSelectedCount, useWordSelectionStore } from '../store';

interface UseSaveSelectedCardsParams {
  meanings: WordMeaningOption[];
  targetLanguageCode: string;
}

export function useSaveSelectedCards({
  meanings,
  targetLanguageCode,
}: UseSaveSelectedCardsParams) {
  const { t, i18n } = useTranslation('words');
  const navigate = useNavigate();
  const totalSelectedCount = useSelectedCount();
  const { mutateAsync: saveCards, isPending: isSubmitting } =
    useAddCardMutation();

  const submitLabel = formatSubmitLabel({
    count: totalSelectedCount,
    isSubmitting,
    locale: i18n.language || 'ru',
    t,
  });

  const handleSaveSelected = async () => {
    if (totalSelectedCount === 0) return;

    const state = useWordSelectionStore.getState();
    const payload = buildCardsPayload({
      meanings,
      selectedIndices: state.selectedIndices,
      customExamplesByIdx: state.customExamplesByIdx,
      customMeanings: state.customMeanings,
      selectedCustomIds: state.selectedCustomIds,
      targetLanguageCode,
    });

    try {
      await saveCards(payload);
      notify.success(t('addWord.successToast', { count: payload.length }));
      navigate('/');
    } catch {
      notify.error(t('addWord.errorToast'));
    }
  };

  return {
    totalSelectedCount,
    isSubmitting,
    submitLabel,
    handleSaveSelected,
  };
}
