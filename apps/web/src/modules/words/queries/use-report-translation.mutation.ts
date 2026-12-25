import { useMutation, useQueryClient } from '@tanstack/react-query';
import { homeKeys } from '../../home';
import { notify } from '../../notifications';
import { wordsKeys } from '../helpers/words.keys';
import { reportCardTranslation } from '../services/words.service';

export function useReportTranslationMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (params: { cardId: string; note?: string }) =>
      reportCardTranslation(params.cardId, params.note),
    onSuccess: (data) => {
      if (data.updated) {
        void queryClient.invalidateQueries({ queryKey: wordsKeys.all });
        void queryClient.invalidateQueries({ queryKey: homeKeys.all });
        notify.success(
          data.note
            ? `Перевод обновлён: ${data.note}`
            : 'Перевод переформулирован',
        );
      } else {
        notify.success(
          data.note ?? 'Текущий перевод уже точный — оставили как есть.',
        );
      }
    },
    onError: () => {
      notify.error('Не удалось переформулировать перевод');
    },
  });
}
