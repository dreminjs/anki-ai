import { useQuery } from '@tanstack/react-query';
import { practiceKeys } from '../helpers/practice.keys';
import { getPracticeQuestions } from '../services/practice.service';

export function usePracticeQuestionsQuery(languageCode: string) {
  return useQuery({
    queryKey: practiceKeys.questions(languageCode),
    queryFn: () => getPracticeQuestions(languageCode),
    staleTime: 1000 * 60 * 10,
  });
}
