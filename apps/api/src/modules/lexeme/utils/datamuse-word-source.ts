import type { WordFrequency } from '../../../../generated/prisma/enums';

export interface DatamuseCandidate {
  lemma: string;
  frequency: WordFrequency;
  freqPerMillion: number;
}

interface DatamuseRawWord {
  word?: string;
  tags?: string[];
}

export const DATAMUSE_TOPICS = [
  'daily life',
  'travel',
  'cooking',
  'health',
  'technology',
  'business',
  'finance',
  'movies',
  'books',
  'family',
  'culture',
  'science',
  'history',
  'psychology',
  'environment',
  'education',
  'study',
  'conversation',
] as const;

const CLEAN_EN_WORD_RE = /^[a-z]{3,20}$/;
const MIN_FREQ_PER_MILLION = 1.5;

function parseFrequencyTag(tags?: string[]): number | null {
  if (!Array.isArray(tags)) return null;
  const fTag = tags.find((tag) => tag.startsWith('f:'));
  if (!fTag) return null;
  const parsed = Number.parseFloat(fTag.slice(2));
  return Number.isFinite(parsed) ? parsed : null;
}

function toWordFrequency(freqPerMillion: number): WordFrequency {
  if (freqPerMillion >= 30) return 'EVERYDAY';
  if (freqPerMillion >= 5) return 'COMMON';
  return 'RARE';
}

export async function fetchDatamuseTopicWords(
  topic: string,
  max = 100,
): Promise<DatamuseCandidate[]> {
  const url = new URL('https://api.datamuse.com/words');
  url.searchParams.set('topics', topic);
  url.searchParams.set('md', 'fp');
  url.searchParams.set('max', String(Math.min(Math.max(max, 10), 200)));

  const response = await fetch(url, {
    headers: { Accept: 'application/json' },
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    throw new Error(`Datamuse API error: ${response.status}`);
  }

  const rows = (await response.json()) as DatamuseRawWord[];
  if (!Array.isArray(rows)) return [];

  const seen = new Set<string>();
  const candidates: DatamuseCandidate[] = [];

  for (const row of rows) {
    const word = row.word?.trim().toLowerCase();
    if (!word || !CLEAN_EN_WORD_RE.test(word) || seen.has(word)) {
      continue;
    }

    if (row.tags?.includes('prop')) {
      continue;
    }

    const freq = parseFrequencyTag(row.tags);
    if (freq === null || freq < MIN_FREQ_PER_MILLION) {
      continue;
    }

    seen.add(word);
    candidates.push({
      lemma: word,
      frequency: toWordFrequency(freq),
      freqPerMillion: freq,
    });
  }

  candidates.sort((a, b) => b.freqPerMillion - a.freqPerMillion);
  return candidates;
}
