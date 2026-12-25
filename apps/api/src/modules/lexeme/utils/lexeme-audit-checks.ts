import type { Lexeme, LexemeMeaning } from '../../../../generated/prisma/client';

const CYRILLIC_RE = /[\u0400-\u04FF]/;
const LATIN_RE = /[a-zA-Z]/;
const CYRILLIC_LANGS = new Set(['ru', 'uk', 'be', 'bg', 'sr', 'mk']);

export type LexemeWithMeanings = Lexeme & { meanings: LexemeMeaning[] };

/**
 * Fast, zero-token deterministic checks for obvious defects in a Lexeme entry.
 * Returns human-readable issue descriptions passed to the LLM auditor for targeted fixes.
 */
export function detectLexemeIssues(lexeme: LexemeWithMeanings): string[] {
  const issues: string[] = [];
  const targetIsCyrillic = CYRILLIC_LANGS.has(
    lexeme.targetLanguageCode.toLowerCase(),
  );
  const nativeIsCyrillic = CYRILLIC_LANGS.has(
    lexeme.nativeLanguageCode.toLowerCase(),
  );

  if (!lexeme.meaningsComplete) {
    issues.push('meaningsComplete is false');
  }
  if (!lexeme.frequency) {
    issues.push('lexeme.frequency is null');
  }
  if (lexeme.meanings.length === 0) {
    issues.push('lexeme has zero meanings');
    return issues;
  }

  const seenKeys = new Set<string>();

  for (const meaning of lexeme.meanings) {
    const label = `meaning(${meaning.id})`;

    if (!meaning.word.trim()) issues.push(`${label}: empty word`);
    if (!meaning.translation.trim()) issues.push(`${label}: empty translation`);
    if (!meaning.explanation.trim()) issues.push(`${label}: empty explanation`);
    if (!meaning.explanationTranslation.trim()) {
      issues.push(`${label}: empty explanationTranslation`);
    }
    if (!meaning.example.trim()) issues.push(`${label}: empty example`);
    if (!meaning.exampleTranslation.trim()) {
      issues.push(`${label}: empty exampleTranslation`);
    }
    if (!meaning.ipa?.trim()) {
      issues.push(`${label}: missing IPA transcription`);
    }

    if (targetIsCyrillic !== nativeIsCyrillic) {
      if (!targetIsCyrillic && CYRILLIC_RE.test(meaning.word)) {
        issues.push(`${label}: Cyrillic found in target word "${meaning.word}"`);
      }
      if (!targetIsCyrillic && CYRILLIC_RE.test(meaning.example)) {
        issues.push(`${label}: Cyrillic found in target example`);
      }
      if (nativeIsCyrillic && !CYRILLIC_RE.test(meaning.translation) && LATIN_RE.test(meaning.translation)) {
        issues.push(`${label}: native translation "${meaning.translation}" has no Cyrillic`);
      }
      if (
        nativeIsCyrillic &&
        meaning.exampleTranslation.trim() &&
        !CYRILLIC_RE.test(meaning.exampleTranslation)
      ) {
        issues.push(`${label}: exampleTranslation has no Cyrillic`);
      }
    }

    const dedupeKey = `${meaning.partOfSpeech}:${meaning.translation.trim().toLowerCase()}`;
    if (seenKeys.has(dedupeKey)) {
      issues.push(`${label}: duplicate translation "${meaning.translation}" (${meaning.partOfSpeech})`);
    }
    seenKeys.add(dedupeKey);
  }

  return issues;
}
