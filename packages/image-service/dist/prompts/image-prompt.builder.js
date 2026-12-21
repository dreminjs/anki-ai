var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Injectable } from '@nestjs/common';
const SENSO_ART_DIRECTION = 'Minimalist editorial book illustration in warm gouache and fine ink style. ' +
    'Calm warm oat cream background (#FBF9F2), soft botanical sage and muted matcha green accents (#2E6F5E), gentle charcoal linework. ' +
    'Clean composition with generous negative space. ' +
    'Strictly NO text, NO letters, NO numbers, NO watermarks, NO UI elements.';
let ImagePromptBuilder = class ImagePromptBuilder {
    buildStoryCoverPrompt(dto) {
        const moodClause = dto.mood ? `Mood: ${dto.mood}.` : 'Mood: calm, thoughtful, cozy.';
        return [
            `Editorial cover illustration for a short reading story titled "${dto.title}".`,
            `Scene essence: ${dto.summary}.`,
            moodClause,
            SENSO_ART_DIRECTION,
        ].join(' ');
    }
    buildWordIllustrationPrompt(dto) {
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
};
ImagePromptBuilder = __decorate([
    Injectable()
], ImagePromptBuilder);
export { ImagePromptBuilder };
//# sourceMappingURL=image-prompt.builder.js.map