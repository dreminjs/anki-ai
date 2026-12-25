import type { CefrLevel, WordFrequency } from '../../../../generated/prisma/enums';

export interface SeedWordEntry {
  lemma: string;
  cefrLevel: CefrLevel;
  frequency: WordFrequency;
}

/**
 * Core EN -> RU frequency wordlist ordered from A1 to C2.
 * Used by LexemeSeedBackfillService to autonomously populate Lexeme/LexemeMeaning
 * without scraping external dictionary sites.
 */
export const EN_CEFR_WORDLIST: readonly SeedWordEntry[] = [
  // A1 — Everyday core
  ...([
    'time', 'year', 'people', 'way', 'day', 'man', 'woman', 'child', 'world', 'life',
    'hand', 'part', 'place', 'week', 'work', 'home', 'water', 'room', 'mother', 'father',
    'friend', 'family', 'house', 'food', 'money', 'book', 'morning', 'night', 'city', 'street',
    'think', 'know', 'take', 'see', 'come', 'want', 'look', 'use', 'find', 'give',
    'tell', 'call', 'try', 'ask', 'need', 'feel', 'leave', 'put', 'mean', 'keep',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'A1',
    frequency: 'EVERYDAY',
  })),

  // A2 — Daily communication
  ...([
    'actually', 'advice', 'agree', 'almost', 'already', 'although', 'amount', 'angry', 'arrive', 'available',
    'borrow', 'brave', 'bridge', 'busy', 'careful', 'certain', 'chance', 'choose', 'comfortable', 'common',
    'compare', 'complain', 'decide', 'describe', 'different', 'discuss', 'empty', 'enough', 'especially', 'explain',
    'familiar', 'foreign', 'forward', 'habit', 'happen', 'healthy', 'imagine', 'improve', 'include', 'instead',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'A2',
    frequency: 'EVERYDAY',
  })),

  // B1 — Intermediate fluency
  ...([
    'achieve', 'admit', 'afford', 'apologize', 'approach', 'arrange', 'attempt', 'attend', 'attitude', 'avoid',
    'benefit', 'challenge', 'circumstance', 'colleague', 'commit', 'confident', 'consider', 'convince', 'curious', 'deadline',
    'delay', 'demand', 'depend', 'deserve', 'determine', 'disappoint', 'efficient', 'encourage', 'essential', 'evidence',
    'exhausted', 'experience', 'figure out', 'flexible', 'focus', 'grateful', 'hesitate', 'ignore', 'influence', 'manage',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'B1',
    frequency: 'COMMON',
  })),

  // B2 — Upper-intermediate
  ...([
    'accurate', 'acknowledge', 'acquire', 'adequate', 'adjust', 'ambiguous', 'anticipate', 'apparent', 'arbitrary', 'assess',
    'assume', 'bias', 'capable', 'coherent', 'collaborate', 'compelling', 'compromise', 'consequence', 'consistent', 'constraint',
    'contribute', 'controversial', 'crucial', 'deliberate', 'derive', 'diminish', 'distinguish', 'emerge', 'emphasize', 'enhance',
    'evaluate', 'explicit', 'feasible', 'inevitable', 'insight', 'maintain', 'overwhelmed', 'perspective', 'reluctant', 'sustainable',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'B2',
    frequency: 'COMMON',
  })),

  // C1 — Advanced nuance
  ...([
    'alleviate', 'ambiguity', 'articulate', 'bolster', 'candid', 'catalyst', 'complacent', 'concise', 'conducive', 'corroborate',
    'detrimental', 'discrepancy', 'eloquent', 'empirical', 'exacerbate', 'exemplify', 'forthcoming', 'implication', 'inadvertent', 'indispensable',
    'intricate', 'mitigate', 'nuance', 'paradigm', 'pragmatic', 'prevalent', 'profound', 'resilient', 'scrutinize', 'subtle',
    'tangible', 'tentative', 'ubiquitous', 'undermine', 'unprecedented', 'versatile', 'viable', 'vindicate', 'volatile', 'warrant',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'C1',
    frequency: 'RARE',
  })),

  // C2 — Mastery & idiomatic precision
  ...([
    'acumen', 'amalgamate', 'anachronism', 'apocryphal', 'assiduous', 'capricious', 'cogent', 'commensurate', 'conundrum', 'dearth',
    'demarcate', 'ebullient', 'ephemeral', 'equivocal', 'esoteric', 'fastidious', 'harbinger', 'idiosyncratic', 'inexorable', 'magnanimous',
    'mellifluous', 'obfuscate', 'ostensible', 'panacea', 'parsimonious', 'pernicious', 'perspicacious', 'proclivity', 'recalcitrant', 'sanguine',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'C2',
    frequency: 'RARE',
  })),

  // A2 — Core everyday collocations (do, make, get, take, have, give)
  ...([
    'do homework', 'do a favor', 'do your best', 'do the dishes', 'do business', 'do exercise',
    'make a decision', 'make a mistake', 'make sense', 'make progress', 'make an effort', 'make friends',
    'make sure', 'make a difference', 'make up your mind', 'get ready', 'get lost', 'get in touch',
    'take a break', 'take time', 'take care of', 'have a good time', 'give up', 'give it a try',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'A2',
    frequency: 'EVERYDAY',
  })),

  // B1 — High-frequency phrasal verbs & everyday phrases
  ...([
    'get rid of', 'get along with', 'get used to', 'get over', 'get away with', 'get back to',
    'take place', 'take part in', 'take advantage of', 'have a point', 'have in common', 'give away',
    'look forward to', 'run out of', 'come up with', 'put off', 'turn out', 'carry on',
    'deal with', 'end up', 'find out', 'hang out', 'keep up with', 'pick up', 'set up', 'work out',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'B1',
    frequency: 'EVERYDAY',
  })),

  // B2 — Idiomatic collocations & phrasal verbs
  ...([
    'get out of hand', 'take for granted', 'make ends meet', 'do without', 'break down', 'bring up',
    'catch up with', 'come across', 'cut down on', 'fall behind', 'hold on', 'live up to',
    'look into', 'make up for', 'pay off', 'point out', 'put up with', 'show up', 'turn down',
  ] as const).map((lemma): SeedWordEntry => ({
    lemma,
    cefrLevel: 'B2',
    frequency: 'COMMON',
  })),
];
