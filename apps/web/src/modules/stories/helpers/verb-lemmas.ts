const POSSESSIVE_DETERMINERS = new Set([
  'my',
  'your',
  'his',
  'her',
  'its',
  'our',
  'their',
  "one's",
]);

const POSSESSIVE_PLACEHOLDER = '__poss__';

const IRREGULAR_VERB_LEMMAS: Readonly<Record<string, string>> = {
  // do / make / get / take / have / give (core collocation verbs)
  does: 'do',
  did: 'do',
  done: 'do',
  doing: 'do',
  makes: 'make',
  made: 'make',
  making: 'make',
  gets: 'get',
  got: 'get',
  gotten: 'get',
  getting: 'get',
  takes: 'take',
  took: 'take',
  taken: 'take',
  taking: 'take',
  has: 'have',
  had: 'have',
  having: 'have',
  gives: 'give',
  gave: 'give',
  given: 'give',
  giving: 'give',
  // Common phrasal & everyday irregular verbs
  am: 'be',
  is: 'be',
  are: 'be',
  was: 'be',
  were: 'be',
  been: 'be',
  being: 'be',
  became: 'become',
  becoming: 'become',
  began: 'begin',
  begun: 'begin',
  beginning: 'begin',
  blew: 'blow',
  blown: 'blow',
  broke: 'break',
  broken: 'break',
  brought: 'bring',
  built: 'build',
  bought: 'buy',
  caught: 'catch',
  chose: 'choose',
  chosen: 'choose',
  came: 'come',
  coming: 'come',
  cutting: 'cut',
  dealt: 'deal',
  drew: 'draw',
  drawn: 'draw',
  drank: 'drink',
  drunk: 'drink',
  drove: 'drive',
  driven: 'drive',
  ate: 'eat',
  eaten: 'eat',
  fell: 'fall',
  fallen: 'fall',
  felt: 'feel',
  fought: 'fight',
  found: 'find',
  flew: 'fly',
  flown: 'fly',
  forgot: 'forget',
  forgotten: 'forget',
  forgetting: 'forget',
  goes: 'go',
  went: 'go',
  gone: 'go',
  grew: 'grow',
  grown: 'grow',
  hung: 'hang',
  heard: 'hear',
  hid: 'hide',
  hidden: 'hide',
  hiding: 'hide',
  hitting: 'hit',
  held: 'hold',
  kept: 'keep',
  knew: 'know',
  known: 'know',
  laid: 'lay',
  led: 'lead',
  left: 'leave',
  letting: 'let',
  lay: 'lie',
  lain: 'lie',
  lying: 'lie',
  lit: 'light',
  lost: 'lose',
  meant: 'mean',
  met: 'meet',
  paid: 'pay',
  putting: 'put',
  ran: 'run',
  running: 'run',
  said: 'say',
  saw: 'see',
  seen: 'see',
  sold: 'sell',
  sent: 'send',
  setting: 'set',
  shook: 'shake',
  shaken: 'shake',
  shown: 'show',
  shutting: 'shut',
  sat: 'sit',
  sitting: 'sit',
  slept: 'sleep',
  spoke: 'speak',
  spoken: 'speak',
  spent: 'spend',
  stood: 'stand',
  stole: 'steal',
  stolen: 'steal',
  stuck: 'stick',
  struck: 'strike',
  swore: 'swear',
  sworn: 'swear',
  swept: 'sweep',
  swam: 'swim',
  swum: 'swim',
  taught: 'teach',
  tore: 'tear',
  torn: 'tear',
  told: 'tell',
  thought: 'think',
  threw: 'throw',
  thrown: 'throw',
  understood: 'understand',
  woke: 'wake',
  woken: 'wake',
  wore: 'wear',
  worn: 'wear',
  won: 'win',
  winning: 'win',
  wrote: 'write',
  written: 'write',
};

export function normalizePhraseText(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function normalizePossessiveWords(words: readonly string[]): string {
  return words
    .map((word) =>
      POSSESSIVE_DETERMINERS.has(word) ? POSSESSIVE_PLACEHOLDER : word,
    )
    .join(' ');
}

/**
 * Generates likely base-form (lemma) candidates for an English word token,
 * prioritizing irregular verb forms and common regular suffixes (-s, -es, -ies, -ed, -ied, -ing).
 */
export function getVerbLemmaCandidates(word: string): string[] {
  const candidates = new Set<string>([word]);

  const irregular = IRREGULAR_VERB_LEMMAS[word];
  if (irregular) {
    candidates.add(irregular);
  }

  if (word.length < 4) {
    return Array.from(candidates);
  }

  if (word.endsWith('ies') && word.length >= 5) {
    candidates.add(`${word.slice(0, -3)}y`);
  }
  if (word.endsWith('ied') && word.length >= 5) {
    candidates.add(`${word.slice(0, -3)}y`);
  }

  if (word.endsWith('ing') && word.length >= 5) {
    const stem = word.slice(0, -3);
    if (stem.length >= 2) {
      candidates.add(stem);
      candidates.add(`${stem}e`);
      if (
        stem.length >= 3 &&
        stem[stem.length - 1] === stem[stem.length - 2]
      ) {
        candidates.add(stem.slice(0, -1));
      }
    }
  }

  if (word.endsWith('ed') && word.length >= 4) {
    const stem = word.slice(0, -2);
    const stemWithE = word.slice(0, -1);
    if (stem.length >= 2) {
      candidates.add(stem);
      if (
        stem.length >= 3 &&
        stem[stem.length - 1] === stem[stem.length - 2]
      ) {
        candidates.add(stem.slice(0, -1));
      }
    }
    if (stemWithE.length >= 3) {
      candidates.add(stemWithE);
    }
  }

  if (word.endsWith('es') && word.length >= 4) {
    const stem = word.slice(0, -2);
    if (stem.length >= 2) {
      candidates.add(stem);
    }
  }

  if (word.endsWith('s') && !word.endsWith('ss') && word.length >= 4) {
    const stem = word.slice(0, -1);
    if (stem.length >= 3) {
      candidates.add(stem);
    }
  }

  return Array.from(candidates);
}
