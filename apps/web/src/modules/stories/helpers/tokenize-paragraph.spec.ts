import { describe, expect, it } from 'vitest';
import { tokenizeParagraph } from './tokenize-paragraph';
import { getVerbLemmaCandidates } from './verb-lemmas';

describe('verb-lemmas & tokenizeParagraph', () => {
  it('lemmatizes irregular and regular English verb forms', () => {
    expect(getVerbLemmaCandidates('made')).toContain('make');
    expect(getVerbLemmaCandidates('making')).toContain('make');
    expect(getVerbLemmaCandidates('did')).toContain('do');
    expect(getVerbLemmaCandidates('got')).toContain('get');
    expect(getVerbLemmaCandidates('getting')).toContain('get');
    expect(getVerbLemmaCandidates('took')).toContain('take');
    expect(getVerbLemmaCandidates('gave')).toContain('give');
    expect(getVerbLemmaCandidates('ran')).toContain('run');
    expect(getVerbLemmaCandidates('figured')).toContain('figure');
    expect(getVerbLemmaCandidates('carried')).toContain('carry');
  });

  it('matches multi-word phrases with inflected first verbs', () => {
    const vocab = new Set(['make a mistake', 'get rid of', 'give up']);
    const tokens = tokenizeParagraph(
      'Yesterday I made a mistake, got rid of the bug, and never gave up!',
      new Set(),
      vocab,
    );

    const matched = tokens
      .filter((token) => token.isInVocabulary)
      .map((token) => ({
        text: token.text,
        normalized: token.normalizedWord,
      }));

    expect(matched).toEqual([
      { text: 'made a mistake', normalized: 'make a mistake' },
      { text: 'got rid of', normalized: 'get rid of' },
      { text: 'gave up', normalized: 'give up' },
    ]);
  });

  it('matches possessive determiner variants inside collocations', () => {
    const vocab = new Set(['do your best', 'make up your mind']);
    const tokens = tokenizeParagraph(
      'I did my best and finally made up her mind.',
      new Set(),
      vocab,
    );

    const matched = tokens
      .filter((token) => token.isInVocabulary)
      .map((token) => ({
        text: token.text,
        normalized: token.normalizedWord,
      }));

    expect(matched).toEqual([
      { text: 'did my best', normalized: 'do your best' },
      { text: 'made up her mind', normalized: 'make up your mind' },
    ]);
  });

  it('prefers the longest phrase match and respects punctuation boundaries', () => {
    const unknown = new Set(['get out', 'get out of hand', 'take care of']);
    const tokens = tokenizeParagraph(
      'Things got out of hand. Take care, of course!',
      unknown,
      new Set(),
    );

    const unknownMatches = tokens
      .filter((token) => token.isUnknown)
      .map((token) => ({
        text: token.text,
        normalized: token.normalizedWord,
      }));

    expect(unknownMatches).toEqual([
      { text: 'got out of hand', normalized: 'get out of hand' },
    ]);
  });

  it('reconstructs the original paragraph text losslessly', () => {
    const paragraph =
      'She was looking forward to the trip, even though we ran out of coffee.';
    const tokens = tokenizeParagraph(
      paragraph,
      new Set(['look forward to']),
      new Set(['run out of']),
    );

    expect(tokens.map((token) => token.text).join('')).toBe(paragraph);
    expect(
      tokens.find((token) => token.normalizedWord === 'look forward to')
        ?.isUnknown,
    ).toBe(true);
    expect(
      tokens.find((token) => token.normalizedWord === 'run out of')
        ?.isInVocabulary,
    ).toBe(true);
  });
});
