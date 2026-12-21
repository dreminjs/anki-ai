export interface ParagraphToken {
  text: string;
  normalizedWord: string | null;
  isUnknown: boolean;
}

const WORD_SEGMENT_REGEX = /([A-Za-zÀ-ÖØ-öø-ÿ'-]+)/g;

export function normalizeWordToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^['-]+|['-]+$/g, '');
}

export function tokenizeParagraph(
  paragraph: string,
  unknownWords: Set<string>,
): ParagraphToken[] {
  const parts = paragraph.split(WORD_SEGMENT_REGEX);
  const tokens: ParagraphToken[] = [];

  for (const part of parts) {
    if (!part) continue;

    if (WORD_SEGMENT_REGEX.test(part)) {
      WORD_SEGMENT_REGEX.lastIndex = 0;
      const normalized = normalizeWordToken(part);
      tokens.push({
        text: part,
        normalizedWord: normalized || null,
        isUnknown: Boolean(normalized && unknownWords.has(normalized)),
      });
    } else {
      tokens.push({
        text: part,
        normalizedWord: null,
        isUnknown: false,
      });
    }
  }

  return tokens;
}
