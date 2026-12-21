import { useMutation, useQueryClient } from '@tanstack/react-query';
import { homeKeys } from '../../home';
import { createUserCards } from '../services/words.service';

export function useAddCardMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUserCards,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: homeKeys.all });
    },
  });
}
