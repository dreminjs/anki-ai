import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { TSetupUserDto } from 'types';
import { userKeys } from '../helpers/user.keys';
import { setupProfile } from '../services/user.service';

export const useSetupProfileMutation = () => {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (dto: TSetupUserDto) => setupProfile(dto),
    onSuccess: (user) => {
      qc.setQueryData(userKeys.me(), user);
    },
  });
};
