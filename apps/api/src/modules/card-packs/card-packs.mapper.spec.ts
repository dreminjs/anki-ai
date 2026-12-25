import { describe, expect, it } from 'vitest';
import { resolvePackCategoryTag } from './card-packs.mapper';

describe('resolvePackCategoryTag', () => {
  it('preserves explicit canonical 8-shelf categoryTag values', () => {
    expect(
      resolvePackCategoryTag({
        key: 'custom_pack',
        categoryTag: 'phrasal_verbs',
        interest: { key: 'daily_life_household' },
      }),
    ).toBe('phrasal_verbs');

    expect(
      resolvePackCategoryTag({
        key: 'custom_pack_2',
        categoryTag: 'native_age',
        interest: { key: 'relationships_family' },
      }),
    ).toBe('native_age');
  });

  it('infers specific category from pack key even when legacy tag is present', () => {
    expect(
      resolvePackCategoryTag({
        key: 'en_phrases_do_make_a2',
        categoryTag: 'daily',
        interest: { key: 'daily_life_household' },
      }),
    ).toBe('collocations');

    expect(
      resolvePackCategoryTag({
        key: 'en_phrasal_verbs_b1',
        categoryTag: 'daily',
        interest: { key: 'daily_life_household' },
      }),
    ).toBe('phrasal_verbs');

    expect(
      resolvePackCategoryTag({
        key: 'en_age_12_16_b1',
        categoryTag: null,
        interest: { key: 'relationships_family' },
      }),
    ).toBe('native_age');
  });

  it('maps legacy tags cleanly when key has no specific snippet', () => {
    expect(
      resolvePackCategoryTag({
        key: 'generic_pack_1',
        categoryTag: 'slang',
        interest: { key: 'daily_life_household' },
      }),
    ).toBe('live_speech');

    expect(
      resolvePackCategoryTag({
        key: 'generic_pack_2',
        categoryTag: 'students',
        interest: { key: 'daily_life_household' },
      }),
    ).toBe('exams');
  });
});
