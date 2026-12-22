import { describe, expect, it } from 'vitest';
import {
  combineLevelSignals,
  computeDynamicChannelWeights,
  getDifficultyMultiplier,
} from './progress-signals.calculator.js';

describe('progress-signals.calculator', () => {
  describe('getDifficultyMultiplier', () => {
    it('scales points relative to the user working level', () => {
      expect(getDifficultyMultiplier('A1', 'B1')).toBe(0.25);
      expect(getDifficultyMultiplier('A2', 'B1')).toBe(0.5);
      expect(getDifficultyMultiplier('B1', 'B1')).toBe(1);
      expect(getDifficultyMultiplier('B2', 'B1')).toBe(1.5);
      expect(getDifficultyMultiplier('C1', 'B1')).toBe(1.5);
    });
  });

  describe('computeDynamicChannelWeights', () => {
    it('gives 100% weight to vocabulary when only SRS is used', () => {
      const weights = computeDynamicChannelWeights(['vocabulary']);
      expect(weights.writing).toBe(0);
      expect(weights.reading).toBe(0);
      expect(weights.vocabulary).toBeCloseTo(1, 5);
    });

    it('redistributes writing weight to reading and vocabulary (70/30)', () => {
      const weights = computeDynamicChannelWeights(['reading', 'vocabulary']);
      expect(weights.writing).toBe(0);
      expect(weights.reading).toBeCloseTo(0.7, 5);
      expect(weights.vocabulary).toBeCloseTo(0.3, 5);
    });

    it('uses base 50/35/15 weights when all channels are active', () => {
      const weights = computeDynamicChannelWeights([
        'writing',
        'reading',
        'vocabulary',
      ]);
      expect(weights.writing).toBeCloseTo(0.5, 5);
      expect(weights.reading).toBeCloseTo(0.35, 5);
      expect(weights.vocabulary).toBeCloseTo(0.15, 5);
    });
  });

  describe('combineLevelSignals', () => {
    it('downgrades an overstated self-reported level during initial calibration', () => {
      const result = combineLevelSignals({
        fallbackLevel: 'C1',
        previousLevel: 'C1',
        vocabCards: [
          {
            cefrLevel: 'A2',
            reps: 3,
            lapses: 0,
            stability: 5,
            selfMarkedKnown: false,
            isReviewStatus: true,
          },
          {
            cefrLevel: 'B2',
            reps: 4,
            lapses: 3,
            stability: 0.5,
            selfMarkedKnown: false,
            isReviewStatus: false,
          },
        ],
        readingItems: [
          { level: 'A2', bestScore: 0.9, failedAttempts: 0, passed: true },
          { level: 'B2', bestScore: 0.25, failedAttempts: 2, passed: false },
        ],
        allowDowngrade: true,
      });

      expect(result.assessedCefr).toBe('A2');
      expect(result.confidence).toBe('CONFIRMED');
      expect(result.activeChannels).toEqual(['reading', 'vocabulary']);
      expect(result.verdictSummary).toContain('A2');
    });

    it('prevents automatic downgrade once level is confirmed', () => {
      const result = combineLevelSignals({
        fallbackLevel: 'B2',
        previousLevel: 'B2',
        vocabCards: [
          {
            cefrLevel: 'A2',
            reps: 2,
            lapses: 0,
            stability: 4,
            selfMarkedKnown: false,
            isReviewStatus: true,
          },
        ],
        readingItems: [
          { level: 'A2', bestScore: 0.85, failedAttempts: 0, passed: true },
        ],
        allowDowngrade: false,
      });

      expect(result.assessedCefr).toBe('B2');
      expect(result.confidence).toBe('CONFIRMED');
    });

    it('marks vocab-only users as PROVISIONAL without blocking progress', () => {
      const result = combineLevelSignals({
        fallbackLevel: 'B1',
        previousLevel: 'B1',
        vocabCards: [
          {
            cefrLevel: 'B1',
            reps: 2,
            lapses: 0,
            stability: 4,
            selfMarkedKnown: false,
            isReviewStatus: true,
          },
        ],
        readingItems: [],
        allowDowngrade: true,
      });

      expect(result.assessedCefr).toBe('B1');
      expect(result.confidence).toBe('PROVISIONAL');
      expect(result.activeChannels).toEqual(['vocabulary']);
      expect(result.weights.vocabulary).toBeCloseTo(1, 5);
    });
  });
});
