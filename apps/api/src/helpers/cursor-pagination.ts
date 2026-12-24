export interface CursorPage<T> {
  items: T[];
  nextCursor: string | null;
  hasMore: boolean;
}

/**
 * Slices a `take: limit + 1` Prisma result into a standard cursor page.
 */
export function buildCursorPage<T>(
  rows: T[],
  limit: number,
  getCursor: (item: T) => string,
): CursorPage<T> {
  const hasMore = rows.length > limit;
  const items = hasMore ? rows.slice(0, limit) : rows;
  const lastItem = items[items.length - 1];
  const nextCursor = hasMore && lastItem ? getCursor(lastItem) : null;

  return {
    items,
    nextCursor,
    hasMore,
  };
}
