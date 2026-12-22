import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../infra/api';
import type { ProgressOverviewResponse } from '../queries/use-progress-overview.query';

export function useRecalibrateLevelMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data } =
        await apiClient.post<ProgressOverviewResponse>('/progress/recalibrate');
      return data;
    },
    onSuccess: (nextOverview) => {
      queryClient.setQueryData(['progress', 'overview'], nextOverview);
      void queryClient.invalidateQueries({ queryKey: ['home', 'overview'] });
    },
  });
}
