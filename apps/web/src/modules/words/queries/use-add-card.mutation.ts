import { useMutation, useQueryClient } from '@tanstack/react-query';
import { homeKeys } from '../../home';
import { createUserCard } from '../services/words.service';

export function useAddCardMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUserCard,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: homeKeys.all });
    },
  });
}
