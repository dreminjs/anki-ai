import { useMemo } from 'react';
import type { PracticeAnswersPage } from '../models/practice.interface';

export function usePracticeExchanges(pages: PracticeAnswersPage[] | undefined) {
  // API returns newest-first; reverse so the chat reads oldest -> newest
  return useMemo(() => {
    const flat = pages?.flatMap((page) => page.items) ?? [];
    return [...flat].reverse();
  }, [pages]);
}
