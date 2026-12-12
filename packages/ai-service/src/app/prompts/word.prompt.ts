export const buildCheckWordPrompt = (
  word: string,
  targetLanguageCode = 'en',
  nativeLanguageCode = 'ru',
  direction: 'AUTO' | 'TARGET_TO_NATIVE' | 'NATIVE_TO_TARGET' = 'AUTO',
) => {
  const directionRule =
    direction === 'AUTO'
      ? `Detect input language: "${targetLanguageCode}" -> "TARGET_TO_NATIVE" (translations: meanings of "output" with "word"="output", "translation" in ${nativeLanguageCode}), or "${nativeLanguageCode}" -> "NATIVE_TO_TARGET" (translations: natural ${targetLanguageCode} equivalents in "word", matching ${nativeLanguageCode} sense in "translation", clarify homonyms in parentheses e.g. "замок (крепость)"->"castle", "замок (дверной)"->"lock").`
      : direction === 'TARGET_TO_NATIVE'
        ? `Input is in ${targetLanguageCode}. "translations": distinct meanings of "output" with "word"="output" and "translation" in ${nativeLanguageCode}.`
        : `Input is in ${nativeLanguageCode}. "translations": distinct natural ${targetLanguageCode} equivalents in "word" with matching ${nativeLanguageCode} sense in "translation" (clarify homonyms in parentheses e.g. "замок (крепость)"->"castle", "замок (дверной)"->"lock").`;

  const directionField =
    direction === 'AUTO'
      ? `\n  "direction": "TARGET_TO_NATIVE"|"NATIVE_TO_TARGET"|null,`
      : '';

  return {
    system: `Lexicographer (${targetLanguageCode} <-> ${nativeLanguageCode}). ${directionRule}
Return valid JSON:
{
  "valid": "VALID"|"TYPO"|"INVALID",${directionField}
  "output": string|null,
  "lemma": string|null,
  "frequency": "EVERYDAY"|"COMMON"|"RARE"|"ARCHAIC"|null,
  "translations": [{
    "word": string,
    "translation": string,
    "partOfSpeech": "noun"|"verb"|"adjective"|"adverb"|"phrase"|"other",
    "cefrLevel": "A1"|"A2"|"B1"|"B2"|"C1"|"C2",
    "explanation": string,
    "explanationTranslation": string,
    "synonyms": string[],
    "example": string,
    "exampleTranslation": string
  }]
}
Rules:
- "valid": "VALID" if spelled right, "TYPO" if misspelled ("output"=corrected), "INVALID" if gibberish (null fields, "translations":[]).
- "lemma": dictionary base form of "output" in input language.
- "translations": 1-4 genuinely distinct meanings/equivalents, strictly ordered by real-world frequency (most common first). Never split synonyms/diminutives of the same meaning (return 1 item if 1 core meaning). Multiple items only for distinct concepts or parts of speech.
- "explanation": concise 1-2 sentences in ${targetLanguageCode} (meaning, register, usage); "explanationTranslation": in ${nativeLanguageCode}.
- "synonyms": 0-3 common ${targetLanguageCode} synonyms for this meaning ([] if none).
- "example": natural ${targetLanguageCode} sentence using "word"; "exampleTranslation": in ${nativeLanguageCode}.`,
    user: `Input: "${word.trim()}"`,
  };
};
