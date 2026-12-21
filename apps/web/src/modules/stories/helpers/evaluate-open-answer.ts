import type {
  OpenAnswerEvaluation,
  StoryOpenPrompt,
} from '../models/stories.interface';
import {
  WRITING_GAIN_PER_TARGET_WORD,
  WRITING_LENGTH_MAX_GAIN,
  WRITING_MAX_GAIN,
  WRITING_VOCAB_MAX_GAIN,
} from './skill-gain';
import { normalizeWordToken } from './tokenize-paragraph';

const WORD_REGEX = /[A-Za-zÀ-ÖØ-öø-ÿ'-]+/g;
const MIN_STEM_LENGTH = 4;

export function extractWords(text: string): string[] {
  return (text.match(WORD_REGEX) ?? [])
    .map(normalizeWordToken)
    .filter(Boolean);
}

function containsTargetWord(words: string[], target: string): boolean {
  const normalizedTarget = target.toLowerCase();
  return words.some(
    (word) =>
      word === normalizedTarget ||
      (normalizedTarget.length >= MIN_STEM_LENGTH &&
        word.startsWith(normalizedTarget)),
  );
}

/** Local pre-check: rewards answer length and usage of story vocabulary. */
export function evaluateOpenAnswer(
  text: string,
  prompt: StoryOpenPrompt,
): OpenAnswerEvaluation {
  const words = extractWords(text);
  const usedWords = prompt.targetWords.filter((target) =>
    containsTargetWord(words, target),
  );

  const lengthRatio = Math.min(1, words.length / prompt.minWords);
  const lengthGain = Math.round(lengthRatio * WRITING_LENGTH_MAX_GAIN);
  const vocabGain = Math.min(
    WRITING_VOCAB_MAX_GAIN,
    usedWords.length * WRITING_GAIN_PER_TARGET_WORD,
  );

  return {
    wordCount: words.length,
    usedWords,
    meetsMinimum: words.length >= prompt.minWords,
    gain: words.length === 0 ? 0 : lengthGain + vocabGain,
    maxGain: WRITING_MAX_GAIN,
  };
}
