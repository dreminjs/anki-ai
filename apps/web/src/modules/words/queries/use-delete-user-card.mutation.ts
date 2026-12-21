import { useMutation, useQueryClient } from '@tanstack/react-query';
import { homeKeys } from '../../home';
import { wordsKeys } from '../helpers/words.keys';
import { deleteUserCard } from '../services/words.service';

export function useDeleteUserCardMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteUserCard,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: wordsKeys.all });
      void queryClient.invalidateQueries({ queryKey: homeKeys.all });
    },
  });
}
