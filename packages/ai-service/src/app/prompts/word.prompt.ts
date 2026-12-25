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
  "wordBreakdown": {
    "coreIdea": string,
    "collocations": [{ "phrase": string, "translation": string }],
    "usageNote": string|null
  }|null,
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
- "valid": "VALID" if spelled right, "TYPO" if misspelled ("output"=corrected), "INVALID" if gibberish (null fields, "wordBreakdown":null, "translations":[]).
- "lemma": dictionary base form of "output" in input language. For multi-word expressions (collocations, phrasal verbs, idioms), normalize to canonical base form: base verb + fixed particle/preposition/noun without variable possessive pronouns or dummy objects (e.g. "made a mistake" -> "make a mistake", "getting rid of it" -> "get rid of", "did my homework" -> "do homework", "gave up" -> "give up").
- For multi-word expressions (collocations, phrasal verbs, idioms), set "partOfSpeech" to "phrase" and keep the canonical expression in "word".
- In every item of "translations", "word" MUST ALWAYS be written in ${targetLanguageCode} (the target language being learned) and "translation" MUST ALWAYS be written in ${nativeLanguageCode} (the native language). Never put the ${nativeLanguageCode} word into "word".
- "wordBreakdown": compact mnemonic breakdown (null if INVALID):
  - "coreIdea": 1-2 short sentences strictly in ${targetLanguageCode} explaining the single underlying mental image/logic connecting the meanings (do NOT just list translations and do NOT use ${nativeLanguageCode}).
  - "collocations": 2-4 high-frequency real-life phrases/collocations/phrasal verbs in ${targetLanguageCode} ("phrase" in ${targetLanguageCode}) with concise natural translations in ${nativeLanguageCode} in "translation" (e.g. for en->ru: "free of charge" -> "бесплатно", "make a mistake" -> "совершить ошибку", "get rid of" -> "избавиться от").
  - "usageNote": 1 concise nuance or "don't confuse with..." tip strictly in ${targetLanguageCode} (e.g. "Use 'make' when creating a result, 'do' for actions and tasks"), or null if there is no notable confusion.
- "translations": 1-4 genuinely distinct meanings/equivalents, strictly ordered by real-world frequency (most common first). Never split synonyms/diminutives of the same meaning (return 1 item if 1 core meaning). Multiple items only for distinct concepts or parts of speech.
- "explanation": concise 1-2 sentences in ${targetLanguageCode} (meaning, register, usage); "explanationTranslation": in ${nativeLanguageCode}.
- "synonyms": 0-3 common ${targetLanguageCode} synonyms for this meaning ([] if none).
- "example": natural sentence strictly in ${targetLanguageCode} using "word" (never in ${nativeLanguageCode}); "exampleTranslation": concise translation of "example" in ${nativeLanguageCode}.`,
    user: `Input: "${word.trim()}"`,
  };
};
