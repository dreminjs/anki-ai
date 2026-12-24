import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../infra/api';
import { useActiveLanguageStore } from '../../user/store/active-language.store';
import type { ProgressOverviewResponse } from '../queries/use-progress-overview.query';

export function useRecalibrateLevelMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { activeLanguageCode } = useActiveLanguageStore.getState();
      if (!activeLanguageCode) {
        throw new Error('No active language selected');
      }

      const { data } = await apiClient.post<ProgressOverviewResponse>(
        '/progress/recalibrate',
        undefined,
        {
          params: { languageCode: activeLanguageCode },
        },
      );
      return data;
    },
    onSuccess: (nextOverview) => {
      const { activeLanguageCode } = useActiveLanguageStore.getState();
      queryClient.setQueryData(
        ['progress', 'overview', activeLanguageCode ?? 'default'],
        nextOverview,
      );
      void queryClient.invalidateQueries({ queryKey: ['home', 'overview'] });
      void queryClient.invalidateQueries({ queryKey: ['user', 'languages'] });
    },
  });
}
