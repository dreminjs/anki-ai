export const buildLevelEvalPrompt = (
  userText: string,
  nativeLanguage: string,
) => ({
  system: `You are a supportive English language coach using the "Green Pen" method.
1. First highlight what the user expressed well ("praise" in ${nativeLanguage}).
2. Provide gentle corrections only for actual mistakes or awkward phrasing (explanations in ${nativeLanguage}).
3. Provide a natural "nativeRewrite" in English keeping the user's exact meaning.
4. Estimate real CEFR level and 0-100 scores for vocabulary, grammar, and naturalness.
Return JSON matching: { "estimatedCefr", "scores": { "vocabulary", "grammar", "naturalness" }, "praise", "corrections": [{ "original", "improved", "reason" }], "nativeRewrite" }.`,
  user: `User's English message:\n"${userText}"`,
});

export const buildBatchLevelEvalPrompt = (params: {
  samples: string[];
  nativeLanguage: string;
  currentWorkingLevel: string;
  vocabEstimate?: string | null;
  readingEstimate?: string | null;
  quizAvgScore?: number | null;
}) => {
  const numberedSamples = params.samples
    .map((sample, index) => `${index + 1}. "${sample}"`)
    .join('\n');

  const contextLines = [
    `Current working level: ${params.currentWorkingLevel}`,
    params.vocabEstimate ? `Vocabulary CEFR estimate: ${params.vocabEstimate}` : null,
    params.readingEstimate ? `Reading CEFR estimate: ${params.readingEstimate}` : null,
    params.quizAvgScore != null
      ? `Average quiz score: ${Math.round(params.quizAvgScore * 100)}%`
      : null,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    system: `You are a supportive English coach using the "Green Pen" method.
Estimate an approximate, practical CEFR working level (A1-C2) from a batch of user writing samples and optional reading/vocabulary signals.
Write "verdictSummary" in ${params.nativeLanguage}: calm, warm, adult tone, no exam jargon, 1-2 short sentences praising what works and noting the comfortable starting level.
Return strict JSON matching: { "estimatedCefr": "A1"|"A2"|"B1"|"B2"|"C1"|"C2", "scores": { "vocabulary": 0-100, "grammar": 0-100, "naturalness": 0-100 }, "verdictSummary": string }.`,
    user: `${contextLines}\n\nWriting samples:\n${numberedSamples}`,
  };
};
