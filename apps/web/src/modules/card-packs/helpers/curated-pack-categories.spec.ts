import { describe, expect, it } from 'vitest';
import type { InterestWithCategory } from '../../interests';
import {
  CURATED_PACK_CATEGORIES,
  resolveClientPackCategory,
} from './curated-pack-categories';
import { resolvePackFallbackCover } from './resolve-pack-cover';

const mockInterest = (key: string): InterestWithCategory => ({
  id: '00000000-0000-4000-8000-000000000010',
  key,
  name: key,
  interestCategoryId: '00000000-0000-4000-8000-000000000020',
  interestCategory: {
    id: '00000000-0000-4000-8000-000000000020',
    key: 'life',
    name: 'Life',
  },
});

describe('curated-pack-categories & cover fallbacks', () => {
  it('exposes 8 ordered shelf categories', () => {
    expect(CURATED_PACK_CATEGORIES).toHaveLength(8);
  });

  it('resolves pack categories consistently on the client', () => {
    expect(
      resolveClientPackCategory({
        key: 'en_live_small_talk_a2',
        categoryTag: 'live_speech',
        interest: mockInterest('relationships_family'),
      }),
    ).toBe('live_speech');

    expect(
      resolveClientPackCategory({
        key: 'en_it_essentials_b2',
        interest: mockInterest('it_technology'),
      }),
    ).toBe('work_it');
  });

  it('returns non-empty fallback cover artwork for every category', () => {
    for (const category of CURATED_PACK_CATEGORIES) {
      const cover = resolvePackFallbackCover(
        {
          key: `en_${category}_sample`,
          categoryTag: category,
          interest: mockInterest('daily_life_household'),
        },
        0,
      );
      expect(typeof cover).toBe('string');
      expect(cover.length).toBeGreaterThan(0);
    }
  });
});
