import { useMutation, useQueryClient } from '@tanstack/react-query';
import { homeKeys } from '../../home';
import { wordsKeys } from '../../words';
import { submitCardReview } from '../services/study.service';

export function useSubmitReviewMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: submitCardReview,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: homeKeys.all });
      void queryClient.invalidateQueries({ queryKey: wordsKeys.all });
    },
  });
}
