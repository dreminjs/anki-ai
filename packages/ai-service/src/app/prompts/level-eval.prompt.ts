export const buildLevelEvalPrompt = (
  userText: string,
  nativeLanguage: string,
  context?: {
    question?: string;
    targetWords?: string[];
    currentLevel?: string;
  },
) => {
  const contextLines = [
    context?.currentLevel
      ? `Target learner level: ${context.currentLevel}`
      : null,
    context?.question ? `Question asked: "${context.question}"` : null,
    context?.targetWords && context.targetWords.length > 0
      ? `Target vocabulary from the story: ${context.targetWords.join(', ')}`
      : null,
  ]
    .filter(Boolean)
    .join('\n');

  return {
    system: `You are a supportive English language coach using the "Green Pen" method.
1. First highlight what the user expressed well ("praise" in ${nativeLanguage}), warm and specific (1 short sentence).
2. Provide gentle, genuinely useful corrections for ALL real grammar, article, punctuation, preposition, and awkward phrasing issues (explanations in ${nativeLanguage}). Do NOT ignore missing articles, awkward calques, or comma splices.
3. Check if the answer actually addresses the question (if provided) and note anything missing gently inside "corrections" or "praise".
4. Provide a natural "nativeRewrite" in English keeping the user's exact meaning${context?.targetWords?.length ? ', naturally weaving in 1-2 of the target vocabulary words if they fit' : ''}.
5. Estimate real CEFR level and 0-100 scores for vocabulary, grammar, and naturalness.
Return strict JSON matching: { "estimatedCefr": "A1"|"A2"|"B1"|"B2"|"C1"|"C2", "scores": { "vocabulary": 0-100, "grammar": 0-100, "naturalness": 0-100 }, "praise": string, "corrections": [{ "original": string, "improved": string, "reason": string }], "nativeRewrite": string }.`,
    user: `${contextLines ? `${contextLines}\n\n` : ''}User's English answer:\n"${userText}"`,
  };
};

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
