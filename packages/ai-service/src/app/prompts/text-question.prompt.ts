

export const buildTextQuestionPrompt = (text: string, level: string) => ({
  system: `Ask ONE open-ended, thought-provoking follow-up question based on the text so the user can share their personal opinion in 2-3 sentences (CEFR ${level}).
Also suggest 2-3 useful words from the text they can use in their reply.
Return JSON: { "question": string, "hintWords": string[] }.`,
  user: `Text:\n${text}`,
});

export const buildDailyQuestionPrompt = (params: {
  level: string;
  interests: string[];
  timeOfDay: 'morning' | 'afternoon' | 'evening';
  targetWord?: string;
}) => ({
  system: `Generate a warm, low-stress daily check-in question in English for CEFR ${params.level}.
It should take 15-30 seconds to answer. If a targetWord is provided, craft the question so the user is naturally tempted to use that word.
Return JSON: { "tag": string, "question": string, "targetWordToUse": string | null }.`,
  user: `Time: ${params.timeOfDay}, Interests: ${params.interests.join(', ')}, Target word: ${params.targetWord ?? 'none'}`,
});
