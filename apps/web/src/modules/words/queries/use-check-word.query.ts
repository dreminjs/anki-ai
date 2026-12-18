import { useQuery } from '@tanstack/react-query';
import { wordsKeys } from '../helpers/words.keys';
import { checkWordForCard } from '../services/words.service';

interface UseCheckWordQueryParams {
  content: string;
  targetLanguageCode: string;
  nativeLanguageCode: string;
  enabled?: boolean;
}

export function useCheckWordQuery({
  content,
  targetLanguageCode,
  nativeLanguageCode,
  enabled = true,
}: UseCheckWordQueryParams) {
  const trimmed = content.trim();

  return useQuery({
    queryKey: wordsKeys.checkWord(
      trimmed,
      targetLanguageCode,
      nativeLanguageCode,
    ),
    queryFn: () =>
      checkWordForCard({
        content: trimmed,
        targetLanguageCode,
        nativeLanguageCode,
      }),
    enabled: enabled && trimmed.length >= 2,
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}
