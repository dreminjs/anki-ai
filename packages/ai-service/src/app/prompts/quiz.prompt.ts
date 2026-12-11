export const buildQuizPrompt = (text: string, level: string) => ({
  system: `Create 3 reading comprehension & vocabulary-in-context multiple choice questions for CEFR ${level}.
Return JSON: { "questions": [{ "question": string, "options": [string, string, string, string], "correctIndex": number, "explanation": string }] }.`,
  user: `Text:\n${text}`,
});
