import { useCallback } from 'react';
import { useNavigate } from 'react-router';
import type { TodayWordsSession } from '../models/home.interface';

export function useTodayWordsSession(session: TodayWordsSession) {
  const navigate = useNavigate();

  const startStudy = useCallback(() => {
    void navigate('/study');
  }, [navigate]);

  const repeatMore = useCallback(() => {
    void navigate('/study');
  }, [navigate]);

  const addWord = useCallback(() => {
    void navigate('/words/new');
  }, [navigate]);

  return {
    effectiveSession: session,
    startStudy,
    repeatMore,
    addWord,
  };
}
