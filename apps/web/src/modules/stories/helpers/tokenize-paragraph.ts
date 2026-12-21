export interface ParagraphToken {
  text: string;
  normalizedWord: string | null;
  isUnknown: boolean;
  isInVocabulary: boolean;
}

const WORD_SEGMENT_REGEX = /([A-Za-zÀ-ÖØ-öø-ÿ'-]+)/g;

export function normalizeWordToken(raw: string): string {
  return raw
    .toLowerCase()
    .replace(/^['-]+|['-]+$/g, '');
}

function matchesVocabWord(word: string, vocabWords: Set<string>): boolean {
  if (vocabWords.has(word)) return true;
  if (word.length < 4) return false;

  for (const suffix of ['s', 'es', 'ed', 'ing', 'd']) {
    if (word.endsWith(suffix)) {
      const stem = word.slice(0, -suffix.length);
      if (stem.length >= 3 && vocabWords.has(stem)) {
        return true;
      }
    }
  }
  return false;
}

export function tokenizeParagraph(
  paragraph: string,
  unknownWords: Set<string>,
  vocabWords: Set<string> = new Set(),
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
        isInVocabulary: Boolean(
          normalized && matchesVocabWord(normalized, vocabWords),
        ),
      });
    } else {
      tokens.push({
        text: part,
        normalizedWord: null,
        isUnknown: false,
        isInVocabulary: false,
      });
    }
  }

  return tokens;
}
