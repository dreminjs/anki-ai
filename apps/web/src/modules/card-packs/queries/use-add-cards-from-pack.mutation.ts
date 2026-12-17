import { useMutation } from '@tanstack/react-query';
import type { TAddUserCardsFromPackDto } from 'types';
import { addCardsFromPack } from '../services/card-packs.service';

export const useAddCardsFromPackMutation = () =>
  useMutation({
    mutationFn: (dto: TAddUserCardsFromPackDto) => addCardsFromPack(dto),
  });
