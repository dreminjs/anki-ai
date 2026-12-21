import { useCallback, useEffect, useMemo, useState } from 'react';
import { paginateParagraphs } from '../helpers/paginate-story';

export function useStoryPagination(
  storyId: string | undefined,
  paragraphs: string[],
) {
  const pages = useMemo(() => paginateParagraphs(paragraphs), [paragraphs]);
  const [pageIndex, setPageIndex] = useState(0);

  const totalPages = Math.max(1, pages.length);

  useEffect(() => {
    setPageIndex(0);
  }, [storyId]);

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pageIndex]);

  const goNext = useCallback(() => {
    setPageIndex((index) => Math.min(index + 1, totalPages - 1));
  }, [totalPages]);

  const goPrev = useCallback(() => {
    setPageIndex((index) => Math.max(index - 1, 0));
  }, []);

  const reset = useCallback(() => {
    setPageIndex(0);
  }, []);

  return {
    currentParagraphs: pages[pageIndex] ?? [],
    pageIndex,
    totalPages,
    isFirst: pageIndex === 0,
    isLast: pageIndex >= totalPages - 1,
    goNext,
    goPrev,
    reset,
  };
}
