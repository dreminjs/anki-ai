import {
  useMutation,
  useQueryClient,
  type InfiniteData,
} from '@tanstack/react-query';
import { homeKeys } from '../../home/helpers/home.keys';
import { notify } from '../../notifications';
import { practiceKeys } from '../helpers/practice.keys';
import type { PracticeAnswersPage } from '../models/practice.interface';
import { submitPracticeAnswer } from '../services/practice.service';

export interface SubmitPracticeAnswerVariables {
  questionId: string;
  answer: string;
}

export function useSubmitPracticeAnswerMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (variables: SubmitPracticeAnswerVariables) =>
      submitPracticeAnswer(variables),
    onSuccess: (createdItem) => {
      queryClient.setQueryData<InfiniteData<PracticeAnswersPage>>(
        practiceKeys.answers,
        (old) => {
          if (!old || old.pages.length === 0) {
            return {
              pages: [{ items: [createdItem], nextCursor: null, hasMore: false }],
              pageParams: [undefined],
            };
          }
          const [firstPage, ...restPages] = old.pages;
          return {
            ...old,
            pages: [
              {
                ...firstPage,
                items: [createdItem, ...firstPage.items],
              },
              ...restPages,
            ],
          };
        },
      );
      void queryClient.invalidateQueries({ queryKey: homeKeys.all });
    },
    onError: () => {
      notify.error('Не удалось отправить ответ');
    },
  });
}
