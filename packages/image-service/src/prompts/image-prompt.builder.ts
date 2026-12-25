import { Injectable } from '@nestjs/common';
import type {
  TGeneratePackCoverDto,
  TGenerateStoryCoverDto,
  TGenerateWordIllustrationDto,
} from 'contracts';

const SENSO_ART_DIRECTION =
  'Minimalist editorial book illustration in warm gouache and fine ink style. ' +
  'Calm warm oat cream background (#FBF9F2), soft botanical sage and muted matcha green accents (#2E6F5E), gentle charcoal linework. ' +
  'Clean composition with generous negative space. ' +
  'Strictly NO text, NO letters, NO numbers, NO watermarks, NO UI elements.';

const PACK_CATEGORY_PALETTES: Readonly<Record<string, string>> = {
  live_speech:
    'Warm café conversation scene with expressive people, soft terracotta, honey ochre, and botanical sage gouache tones.',
  phrasal_verbs:
    'Dynamic everyday motion metaphor in warm editorial gouache, burnt sienna, olive green, and warm linen tones.',
  collocations:
    'Cozy everyday objects harmoniously paired together on a warm wooden desk, soft sage, amber, and cream tones.',
  media_books:
    'Atmospheric reading nook or cinema moment bathed in golden afternoon light, warm walnut, forest green, and cream tones.',
  exams:
    'Calm focused study desk with open notebook, botanical plant, and warm lamp light, sage green, slate, and parchment tones.',
  work_it:
    'Modern creative studio workspace with coffee cup, notebook, and indoor plant by a sunny window, warm slate and matcha tones.',
  travel_daily:
    'Sunlit European street café, train window, or cozy morning kitchen scene in warm ochre, sage, and terracotta gouache.',
  native_age:
    'Heartwarming slice-of-life human moment across generations in soft storybook gouache and warm natural daylight.',
};

@Injectable()
export class ImagePromptBuilder {
  buildStoryCoverPrompt(dto: TGenerateStoryCoverDto): string {
    const moodClause = dto.mood ? `Mood: ${dto.mood}.` : 'Mood: calm, thoughtful, cozy.';
    return [
      `Editorial cover illustration for a short reading story titled "${dto.title}".`,
      `Scene essence: ${dto.summary}.`,
      moodClause,
      SENSO_ART_DIRECTION,
    ].join(' ');
  }

  buildWordIllustrationPrompt(dto: TGenerateWordIllustrationDto): string {
    const posClause = dto.partOfSpeech ? `(${dto.partOfSpeech})` : '';
    const exampleClause = dto.example
      ? `Visual context inspired by: "${dto.example}".`
      : '';

    return [
      `Clear, immediately recognizable visual metaphor illustrating the concept "${dto.word}" ${posClause} meaning "${dto.meaning}".`,
      exampleClause,
      'Single centered subject, memorable flashcard visual cue, uncluttered background.',
      SENSO_ART_DIRECTION,
    ]
      .filter(Boolean)
      .join(' ');
  }

  buildPackCoverPrompt(dto: TGeneratePackCoverDto): string {
    const paletteHint =
      PACK_CATEGORY_PALETTES[dto.category] ??
      'Warm editorial gouache scene with botanical sage, terracotta, and oat cream palette.';
    const sampleClause =
      dto.sampleWords && dto.sampleWords.length > 0
        ? `Subtle thematic cues inspired by concepts like: ${dto.sampleWords.slice(0, 5).join(', ')}.`
        : '';

    return [
      `Square editorial album-style cover art illustrating the vocabulary theme "${dto.title}".`,
      paletteHint,
      sampleClause,
      'Rich full-bleed square composition, warm human & lifestyle storytelling, soft natural lighting, fine gouache texture.',
      'Strictly NO text, NO letters, NO words, NO numbers, NO watermarks, NO UI badges.',
    ]
      .filter(Boolean)
      .join(' ');
  }
}
