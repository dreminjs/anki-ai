import { useMutation, useQueryClient } from '@tanstack/react-query';
import { homeKeys } from '../../home';
import { wordsKeys } from '../helpers/words.keys';
import { createUserCards } from '../services/words.service';

export function useAddCardMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUserCards,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: homeKeys.all });
      void queryClient.invalidateQueries({ queryKey: wordsKeys.all });
    },
  });
}
