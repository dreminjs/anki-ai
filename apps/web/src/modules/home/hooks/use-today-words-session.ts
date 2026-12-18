import { useCallback, useState } from 'react';
import { useNavigate } from 'react-router';
import type {
  TodayWordsSession,
  WordsSessionStatus,
} from '../models/home.interface';

export function useTodayWordsSession(session: TodayWordsSession) {
  const navigate = useNavigate();
  const [statusOverride, setStatusOverride] =
    useState<WordsSessionStatus | null>(null);

  const effectiveSession: TodayWordsSession = {
    ...session,
    status: statusOverride ?? session.status,
  };

  const startStudy = useCallback(() => {
    setStatusOverride('completed');
  }, []);

  const repeatMore = useCallback(() => {
    setStatusOverride('pending');
  }, []);

  const addWord = useCallback(() => {
    navigate('/words/new');
  }, [navigate]);

  return {
    effectiveSession,
    startStudy,
    repeatMore,
    addWord,
  };
}
