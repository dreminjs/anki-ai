import { Injectable } from '@nestjs/common';
import type {
  TGenerateStoryCoverDto,
  TGenerateWordIllustrationDto,
} from 'contracts';

const SENSO_ART_DIRECTION =
  'Minimalist editorial book illustration in warm gouache and fine ink style. ' +
  'Calm warm oat cream background (#FBF9F2), soft botanical sage and muted matcha green accents (#2E6F5E), gentle charcoal linework. ' +
  'Clean composition with generous negative space. ' +
  'Strictly NO text, NO letters, NO numbers, NO watermarks, NO UI elements.';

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
}
