import {
  getVerbLemmaCandidates,
  normalizePhraseText,
  normalizePossessiveWords,
} from './verb-lemmas';

export interface ParagraphToken {
  text: string;
  normalizedWord: string | null;
  isUnknown: boolean;
  isInVocabulary: boolean;
}

interface RawSegment {
  text: string;
  normalized: string | null;
}

interface IndexedPhrase {
  canonical: string;
  isUnknown: boolean;
  isInVocabulary: boolean;
}

interface PhraseIndex {
  byKey: Map<string, IndexedPhrase>;
  maxWordCount: number;
  singleUnknownWords: Set<string>;
  singleVocabWords: Set<string>;
}

const WORD_SEGMENT_REGEX = /([A-Za-zÀ-ÖØ-öø-ÿ'-]+)/g;
const SPACE_ONLY_REGEX = /^\s+$/;
const MAX_PHRASE_WORDS = 6;

export function normalizeWordToken(raw: string): string {
  return raw.toLowerCase().replace(/^['-]+|['-]+$/g, '');
}

function registerPhraseKey(
  byKey: Map<string, IndexedPhrase>,
  key: string,
  canonical: string,
  flags: { isUnknown: boolean; isInVocabulary: boolean },
) {
  const existing = byKey.get(key);
  if (existing) {
    existing.isUnknown = existing.isUnknown || flags.isUnknown;
    existing.isInVocabulary = existing.isInVocabulary || flags.isInVocabulary;
    return;
  }

  byKey.set(key, {
    canonical,
    isUnknown: flags.isUnknown,
    isInVocabulary: flags.isInVocabulary,
  });
}

function buildPhraseIndex(
  unknownWords: Set<string>,
  vocabWords: Set<string>,
): PhraseIndex {
  const byKey = new Map<string, IndexedPhrase>();
  const singleUnknownWords = new Set<string>();
  const singleVocabWords = new Set<string>();
  let maxWordCount = 1;

  const indexEntry = (
    raw: string,
    flags: { isUnknown: boolean; isInVocabulary: boolean },
  ) => {
    const normalized = normalizePhraseText(raw);
    if (!normalized) return;

    const words = normalized.split(' ').filter(Boolean);
    if (words.length <= 1) {
      if (flags.isUnknown) singleUnknownWords.add(normalized);
      if (flags.isInVocabulary) singleVocabWords.add(normalized);
      return;
    }

    if (words.length > MAX_PHRASE_WORDS) return;

    maxWordCount = Math.max(maxWordCount, words.length);
    const exactKey = words.join(' ');
    const possessiveKey = normalizePossessiveWords(words);

    registerPhraseKey(byKey, exactKey, exactKey, flags);
    if (possessiveKey !== exactKey) {
      registerPhraseKey(byKey, possessiveKey, exactKey, flags);
    }
  };

  for (const item of unknownWords) {
    indexEntry(item, { isUnknown: true, isInVocabulary: false });
  }
  for (const item of vocabWords) {
    indexEntry(item, { isUnknown: false, isInVocabulary: true });
  }

  return {
    byKey,
    maxWordCount,
    singleUnknownWords,
    singleVocabWords,
  };
}

function matchesSingleWord(word: string, wordSet: Set<string>): boolean {
  if (wordSet.size === 0) return false;
  if (wordSet.has(word)) return true;

  for (const candidate of getVerbLemmaCandidates(word)) {
    if (wordSet.has(candidate)) {
      return true;
    }
  }
  return false;
}

function findLongestPhraseMatch(
  segments: readonly RawSegment[],
  startIndex: number,
  index: PhraseIndex,
): { endIndex: number; text: string; match: IndexedPhrase } | null {
  if (index.maxWordCount < 2) return null;

  // Collect up to maxWordCount consecutive word segments joined strictly by whitespace
  const wordIndices: number[] = [startIndex];
  let cursor = startIndex;

  while (wordIndices.length < index.maxWordCount) {
    const separator = segments[cursor + 1];
    const nextWord = segments[cursor + 2];

    if (
      !separator ||
      separator.normalized !== null ||
      !SPACE_ONLY_REGEX.test(separator.text) ||
      !nextWord ||
      !nextWord.normalized
    ) {
      break;
    }

    wordIndices.push(cursor + 2);
    cursor += 2;
  }

  if (wordIndices.length < 2) return null;

  const firstWord = segments[wordIndices[0]].normalized!;
  const firstWordCandidates = getVerbLemmaCandidates(firstWord);

  for (let len = wordIndices.length; len >= 2; len -= 1) {
    const tailWords: string[] = [];
    for (let k = 1; k < len; k += 1) {
      tailWords.push(segments[wordIndices[k]].normalized!);
    }

    for (const firstCandidate of firstWordCandidates) {
      const candidateWords = [firstCandidate, ...tailWords];
      const exactKey = candidateWords.join(' ');
      const found =
        index.byKey.get(exactKey) ??
        index.byKey.get(normalizePossessiveWords(candidateWords));

      if (found) {
        const endIndex = wordIndices[len - 1];
        const text = segments
          .slice(startIndex, endIndex + 1)
          .map((seg) => seg.text)
          .join('');
        return { endIndex, text, match: found };
      }
    }
  }

  return null;
}

export function tokenizeParagraph(
  paragraph: string,
  unknownWords: Set<string>,
  vocabWords: Set<string> = new Set(),
): ParagraphToken[] {
  const parts = paragraph.split(WORD_SEGMENT_REGEX);
  const segments: RawSegment[] = [];

  for (const part of parts) {
    if (!part) continue;

    if (WORD_SEGMENT_REGEX.test(part)) {
      WORD_SEGMENT_REGEX.lastIndex = 0;
      const normalized = normalizeWordToken(part);
      segments.push({
        text: part,
        normalized: normalized || null,
      });
    } else {
      segments.push({
        text: part,
        normalized: null,
      });
    }
  }

  const phraseIndex = buildPhraseIndex(unknownWords, vocabWords);
  const tokens: ParagraphToken[] = [];

  for (let i = 0; i < segments.length; i += 1) {
    const segment = segments[i];

    if (!segment.normalized) {
      tokens.push({
        text: segment.text,
        normalizedWord: null,
        isUnknown: false,
        isInVocabulary: false,
      });
      continue;
    }

    const phraseMatch = findLongestPhraseMatch(segments, i, phraseIndex);
    if (phraseMatch) {
      tokens.push({
        text: phraseMatch.text,
        normalizedWord: phraseMatch.match.canonical,
        isUnknown: phraseMatch.match.isUnknown,
        isInVocabulary: phraseMatch.match.isInVocabulary,
      });
      i = phraseMatch.endIndex;
      continue;
    }

    tokens.push({
      text: segment.text,
      normalizedWord: segment.normalized,
      isUnknown: phraseIndex.singleUnknownWords.has(segment.normalized),
      isInVocabulary: matchesSingleWord(
        segment.normalized,
        phraseIndex.singleVocabWords,
      ),
    });
  }

  return tokens;
}
