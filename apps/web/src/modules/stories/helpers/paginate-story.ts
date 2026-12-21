export const PAGE_CHAR_BUDGET = 700;

/** Groups paragraphs into pages so each page fits a phone screen without long scrolling. */
export function paginateParagraphs(
  paragraphs: string[],
  charBudget = PAGE_CHAR_BUDGET,
): string[][] {
  const pages: string[][] = [];
  let current: string[] = [];
  let currentLength = 0;

  for (const paragraph of paragraphs) {
    if (current.length > 0 && currentLength + paragraph.length > charBudget) {
      pages.push(current);
      current = [];
      currentLength = 0;
    }
    current.push(paragraph);
    currentLength += paragraph.length;
  }

  if (current.length > 0) {
    pages.push(current);
  }

  return pages;
}
