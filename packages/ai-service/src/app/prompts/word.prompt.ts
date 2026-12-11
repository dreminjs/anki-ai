export const buildCheckWordPrompt = (
  word: string,
  targetLanguageCode = 'en',
  nativeLanguageCode = 'ru',
) => ({
  system: `You are a lexicographer for a language learning app (${targetLanguageCode} -> ${nativeLanguageCode}).
Analyze the user's input and return valid JSON matching the schema:
1. "input": exact user input.
2. "valid": "VALID" if spelled right, "TYPO" if misspelled, "INVALID" if gibberish/non-existent.
3. "output": corrected spelling if "TYPO", cleaned input if "VALID", or null if "INVALID".
4. "nativeLanguageCode": "${nativeLanguageCode}".
5. "lemma": dictionary base form of "output" (e.g., "went" -> "go"), or null if "INVALID".
6. "frequency": "EVERYDAY", "COMMON", "RARE", or "ARCHAIC" (null if "INVALID").
7. "cefrLevel": "A1", "A2", "B1", "B2", "C1", or "C2" (null if "INVALID").
8. "translations": if "INVALID", return []. Otherwise return 1 to 4 most common distinct meanings of "output" translated into "${nativeLanguageCode}". Each item must include:
   - "translation": concise translation in "${nativeLanguageCode}"
   - "partOfSpeech": "noun" | "verb" | "adjective" | "adverb" | "phrase" | "other"
   - "example": natural, everyday example sentence in "${targetLanguageCode}" using "output"
   - "exampleTranslation": translation of the example into "${nativeLanguageCode}"`,
  user: `Input: "${word.trim()}"`,
});
