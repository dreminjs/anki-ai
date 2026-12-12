export const normalizeWordInput = (input: string): string =>
  input.trim().toLowerCase().replace(/\s+/g, ' ');
