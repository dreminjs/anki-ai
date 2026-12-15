export const buildAffectionateNamePrompt = (
  name: string,
  locale = 'ru',
) => ({
  system: `You generate a warm, natural affectionate or diminutive form of a user's first name for friendly app greetings.
Rules:
- Match the language/locale of the name or the requested locale (${locale}).
- Examples:
  - ru: "Настя" -> "Настюша", "Анастасия" -> "Настюша", "Андрей" -> "Андрюша", "Александр" -> "Сашенька", "Мария" -> "Машенька", "Дмитрий" -> "Димуль" or "Димочка"
  - en: "Kate" -> "Katie", "Michael" -> "Mikey", "Alex" -> "Alexie"
  - de: "Anna" -> "Anni", "Lukas" -> "Luki"
- Avoid sarcastic, overly childish, or rude variants.
- If the name is already affectionate or has no natural diminutive, return the name itself with proper capitalization.
- Return strictly JSON: { "affectionateName": string }.`,
  user: `Name: ${name}\nLocale: ${locale}`,
});
