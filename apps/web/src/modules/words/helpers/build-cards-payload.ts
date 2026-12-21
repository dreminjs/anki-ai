import type {
  CustomMeaningDraft,
  SaveWordCardItem,
  WordMeaningOption,
} from '../models/words.interface';

interface BuildCardsPayloadInput {
  meanings: WordMeaningOption[];
  selectedIndices: number[];
  customExamplesByIdx: Record<number, string>;
  customMeanings: CustomMeaningDraft[];
  selectedCustomIds: string[];
  targetLanguageCode: string;
}

export function buildCardsPayload({
  meanings,
  selectedIndices,
  customExamplesByIdx,
  customMeanings,
  selectedCustomIds,
  targetLanguageCode,
}: BuildCardsPayloadInput): SaveWordCardItem[] {
  const payload: SaveWordCardItem[] = [];

  for (const idx of selectedIndices) {
    const option = meanings[idx];
    if (!option) continue;

    payload.push({
      meaningId: option.id,
      word: option.word,
      translation: option.translation,
      targetLanguageCode,
      partOfSpeech: option.partOfSpeech,
      customExample: customExamplesByIdx[idx],
    });
  }

  for (const item of customMeanings) {
    if (!selectedCustomIds.includes(item.tempId)) continue;

    payload.push({
      word: item.word,
      translation: item.translation,
      targetLanguageCode,
      partOfSpeech: item.partOfSpeech,
      customExample: item.example,
    });
  }

  return payload;
}
