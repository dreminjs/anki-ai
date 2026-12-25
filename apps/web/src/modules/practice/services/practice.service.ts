import { apiClient } from '../../infra/api';
import type {
  PracticeAnswerItem,
  PracticeAnswersPage,
  PracticeQuestionsPage,
} from '../models/practice.interface';

export async function getPracticeAnswers(
  cursor?: string,
): Promise<PracticeAnswersPage> {
  const { data } = await apiClient.get<PracticeAnswersPage>(
    '/questions/answers',
    {
      params: cursor ? { cursor, limit: 20 } : { limit: 20 },
    },
  );
  return data;
}

export async function getPracticeQuestions(
  languageCode: string,
): Promise<PracticeQuestionsPage> {
  const { data } = await apiClient.get<PracticeQuestionsPage>(
    '/questions/daily',
    {
      params: { languageCode, limit: 30 },
    },
  );
  return data;
}

export async function submitPracticeAnswer(params: {
  questionId: string;
  answer: string;
}): Promise<PracticeAnswerItem> {
  const { data } = await apiClient.post<PracticeAnswerItem>(
    '/questions/answer',
    params,
  );
  return data;
}
