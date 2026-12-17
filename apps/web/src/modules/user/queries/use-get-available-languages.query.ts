import { useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { userKeys } from '../helpers/user.keys';
import { getAvailableLanguages } from '../services/user.service';

const LANGUAGES_STALE_TIME = 1000 * 60 * 30;

export const useGetAvailableLanguagesQuery = () =>
  useQuery({
    queryKey: userKeys.availableLanguages(),
    queryFn: getAvailableLanguages,
    staleTime: LANGUAGES_STALE_TIME,
  });

export const usePrefetchAvailableLanguages = () => {
  const queryClient = useQueryClient();

  useEffect(() => {
    void queryClient.prefetchQuery({
      queryKey: userKeys.availableLanguages(),
      queryFn: getAvailableLanguages,
      staleTime: LANGUAGES_STALE_TIME,
    });
  }, [queryClient]);
};
