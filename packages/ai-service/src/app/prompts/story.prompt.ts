interface IBuildStoryPromptParams {
  level: string;
  topic: string;
  targetWords: string[];
  sourceFact?: string;
  rangeWords: {
    down: number;
    up: number;
  };
}

type StoryPresetParams = Omit<IBuildStoryPromptParams, 'rangeWords'>;

export const buildStoryPrompt = (params: IBuildStoryPromptParams) => ({
  system: `You are a cozy, engaging editor for an English learning app.
Write a ${params.rangeWords.down}-${params.rangeWords.up} word story tailored to CEFR ${params.level}.
Naturally weave in the target words without making the text sound robotic.
Return JSON: { "title": string, "teaser": string, "content": string, "usedTargetWords": string[] }.`,
  user: `Topic: ${params.topic}
Target words to include: ${params.targetWords.join(', ')}
${params.sourceFact ? `Base it on this real fact/article: ${params.sourceFact}` : ''}`,
});

export const buildShortStoryPrompt = (params: StoryPresetParams) =>
  buildStoryPrompt({
    ...params,
    rangeWords: { down: 80, up: 120 },
  });

export const buildMediumStoryPrompt = (params: StoryPresetParams) =>
  buildStoryPrompt({
    ...params,
    rangeWords: { down: 180, up: 240 },
  });

export const buildLongStoryPrompt = (params: StoryPresetParams) =>
  buildStoryPrompt({
    ...params,
    rangeWords: { down: 350, up: 450 },
  });
