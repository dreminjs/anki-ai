import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { TImportPackCardsBodyDto } from 'types';
import { cardPacksKeys } from '../helpers/card-packs.keys';
import { importCardsFromPack } from '../services/card-packs.service';

export const useImportPackCardsMutation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (dto: TImportPackCardsBodyDto) => importCardsFromPack(dto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: cardPacksKeys.all });
      void queryClient.invalidateQueries({ queryKey: ['words'] });
      void queryClient.invalidateQueries({ queryKey: ['home'] });
      void queryClient.invalidateQueries({ queryKey: ['progress'] });
    },
  });
};
