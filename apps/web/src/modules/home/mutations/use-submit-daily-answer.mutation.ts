import { useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiClient } from '../../infra/api';
import { notify } from '../../notifications';

export interface SubmitDailyAnswerVariables {
  questionId: string;
  answer: string;
}

export function useSubmitDailyAnswerMutation() {
  const { t } = useTranslation('home');

  return useMutation({
    mutationFn: async (variables: SubmitDailyAnswerVariables) => {
      await apiClient.post('/questions/answer', {
        questionId: variables.questionId,
        answer: variables.answer,
      });
    },
    onSuccess: () => {
      notify.success(t('question.composerSubmittedToast'));
    },
    onError: () => {
      notify.error('Не удалось отправить ответ');
    },
  });
}
