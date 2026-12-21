/**
 * Skill scale: active production (writing) is weighted ~3x higher than
 * recognition (quiz), because producing language trains recall, not just understanding.
 */
export const QUIZ_GAIN_PER_CORRECT = 1;
export const WRITING_LENGTH_MAX_GAIN = 4;
export const WRITING_GAIN_PER_TARGET_WORD = 2;
export const WRITING_VOCAB_MAX_GAIN = 6;
export const WRITING_MAX_GAIN = WRITING_LENGTH_MAX_GAIN + WRITING_VOCAB_MAX_GAIN;
export const MIN_SUBMIT_WORDS = 5;

export function calculateQuizGain(correctCount: number): number {
  return correctCount * QUIZ_GAIN_PER_CORRECT;
}
