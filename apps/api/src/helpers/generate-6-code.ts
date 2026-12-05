import { randomInt } from 'node:crypto';

const ALPHABET = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';

export function generateVerificationCode(length = 6): string {
  let code = '';

  for (let i = 0; i < length; i++) {
    const randomIndex = randomInt(0, ALPHABET.length);
    code += ALPHABET[randomIndex];
  }

  return code;
}
