import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const pg = require('pg');

function loadEnvDatabaseUrl() {
  const envPath = path.resolve(process.cwd(), '.env');
  const raw = fs.readFileSync(envPath, 'utf8');
  const match = raw.match(/^DATABASE_URL=(.+)$/m);
  if (!match) {
    throw new Error('DATABASE_URL not found in apps/api/.env');
  }
  return match[1].trim().replace(/^["']|["']$/g, '');
}

const VALID_POS = new Set(['noun', 'verb', 'adjective', 'adverb', 'phrase', 'other']);
const VALID_CEFR = new Set(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
const VALID_FREQ = new Set(['EVERYDAY', 'COMMON', 'RARE', 'ARCHAIC']);

const generatedRoot = path.resolve(process.cwd(), 'prisma/seed-data/generated');
const themeDirs = fs
  .readdirSync(generatedRoot, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

const client = new pg.Client({ connectionString: loadEnvDatabaseUrl() });
await client.connect();

try {
  await client.query('BEGIN');

  const langRes = await client.query(
    `SELECT "id" FROM "Language" WHERE "code" = 'en' LIMIT 1`,
  );
  if (langRes.rows.length === 0) {
    throw new Error('Language "en" not found in DB. Run prisma db seed first.');
  }
  const englishId = langRes.rows[0].id;

  const interestRes = await client.query(`SELECT "id", "key" FROM "Interest"`);
  const interestIdByKey = new Map(interestRes.rows.map((row) => [row.key, row.id]));

  const meaningIdByKey = new Map();
  let lexemeCount = 0;
  let meaningCount = 0;
  let packCount = 0;
  let storyCount = 0;

  for (const theme of themeDirs) {
    const dir = path.join(generatedRoot, theme);
    const lexemesPath = path.join(dir, 'lexemes.json');
    const packsPath = path.join(dir, 'packs.json');
    const storiesPath = path.join(dir, 'stories.json');

    // 1. Lexemes & meanings
    if (fs.existsSync(lexemesPath)) {
      const lexemes = JSON.parse(fs.readFileSync(lexemesPath, 'utf8'));
      for (const entry of lexemes) {
        const lemma = String(entry.lemma ?? '').trim().toLowerCase();
        if (!lemma) continue;
        const frequency = VALID_FREQ.has(entry.frequency)
          ? entry.frequency
          : 'COMMON';

        const upsertLexeme = await client.query(
          `INSERT INTO "Lexeme" (
             "id", "lemma", "targetLanguageCode", "nativeLanguageCode",
             "frequency", "meaningsComplete", "updatedAt"
           ) VALUES (gen_random_uuid(), $1, 'en', 'ru', $2::"WordFrequency", true, NOW())
           ON CONFLICT ("targetLanguageCode", "nativeLanguageCode", "lemma")
           DO UPDATE SET "frequency" = EXCLUDED."frequency", "meaningsComplete" = true, "updatedAt" = NOW()
           RETURNING "id"`,
          [lemma, frequency],
        );
        const lexemeId = upsertLexeme.rows[0].id;
        lexemeCount += 1;

        const existingMeanings = await client.query(
          `SELECT "id", "partOfSpeech", LOWER("translation") AS "tr"
           FROM "LexemeMeaning" WHERE "lexemeId" = $1`,
          [lexemeId],
        );

        const meanings = Array.isArray(entry.meanings) ? entry.meanings : [];
        for (const [position, m] of meanings.entries()) {
          const partOfSpeech = VALID_POS.has(m.partOfSpeech)
            ? m.partOfSpeech
            : 'other';
          const cefrLevel = VALID_CEFR.has(m.cefrLevel) ? m.cefrLevel : 'B1';
          const translation = String(m.translation ?? '').trim();
          if (!translation) continue;

          const found = existingMeanings.rows.find(
            (em) =>
              em.partOfSpeech === partOfSpeech &&
              em.tr === translation.toLowerCase(),
          );

          let meaningId;
          if (found) {
            meaningId = found.id;
            await client.query(
              `UPDATE "LexemeMeaning" SET
                 "word" = $1, "cefrLevel" = $2::"CefrLevel",
                 "explanation" = $3, "explanationTranslation" = $4,
                 "synonyms" = $5::text[], "example" = $6, "exampleTranslation" = $7,
                 "position" = $8
               WHERE "id" = $9`,
              [
                m.word ?? lemma,
                cefrLevel,
                m.explanation ?? '',
                m.explanationTranslation ?? '',
                Array.isArray(m.synonyms) ? m.synonyms : [],
                m.example ?? '',
                m.exampleTranslation ?? '',
                position,
                meaningId,
              ],
            );
          } else {
            const created = await client.query(
              `INSERT INTO "LexemeMeaning" (
                 "id", "lexemeId", "word", "translation", "partOfSpeech",
                 "cefrLevel", "explanation", "explanationTranslation",
                 "synonyms", "example", "exampleTranslation", "position"
               ) VALUES (
                 gen_random_uuid(), $1, $2, $3, $4::"PartOfSpeech",
                 $5::"CefrLevel", $6, $7, $8::text[], $9, $10, $11
               ) RETURNING "id"`,
              [
                lexemeId,
                m.word ?? lemma,
                translation,
                partOfSpeech,
                cefrLevel,
                m.explanation ?? '',
                m.explanationTranslation ?? '',
                Array.isArray(m.synonyms) ? m.synonyms : [],
                m.example ?? '',
                m.exampleTranslation ?? '',
                position,
              ],
            );
            meaningId = created.rows[0].id;
            meaningCount += 1;
          }

          if (m.key) {
            meaningIdByKey.set(m.key, meaningId);
          }
        }
      }
    }

    // 2. Card packs
    if (fs.existsSync(packsPath)) {
      const packs = JSON.parse(fs.readFileSync(packsPath, 'utf8'));
      for (const pack of packs) {
        const interestId =
          interestIdByKey.get(pack.interestKey) ?? interestIdByKey.get(theme);
        if (!interestId) {
          console.warn(`Skipping pack ${pack.key}: interest "${pack.interestKey}" not found`);
          continue;
        }

        const savedPack = await client.query(
          `INSERT INTO "CardPack" ("id", "key", "name", "level", "interestId", "languageId")
           VALUES (gen_random_uuid(), $1, $2::jsonb, $3, $4, $5)
           ON CONFLICT ("key") DO UPDATE SET
             "name" = EXCLUDED."name",
             "level" = EXCLUDED."level",
             "interestId" = EXCLUDED."interestId",
             "languageId" = EXCLUDED."languageId"
           RETURNING "id"`,
          [pack.key, JSON.stringify(pack.name), pack.level, interestId, englishId],
        );
        const cardPackId = savedPack.rows[0].id;
        packCount += 1;

        for (const mKey of pack.meaningKeys ?? []) {
          const lexemeMeaningId = meaningIdByKey.get(mKey);
          if (!lexemeMeaningId) continue;
          await client.query(
            `INSERT INTO "CardPackCard" ("id", "cardPackId", "lexemeMeaningId")
             VALUES (gen_random_uuid(), $1, $2)
             ON CONFLICT ("cardPackId", "lexemeMeaningId") DO NOTHING`,
            [cardPackId, lexemeMeaningId],
          );
        }
      }
    }

    // 3. Stories (nullable coverUrl if image file not generated yet so UI never shows broken img)
    if (fs.existsSync(storiesPath)) {
      const stories = JSON.parse(fs.readFileSync(storiesPath, 'utf8'));
      for (const story of stories) {
        const slug = story.id;
        if (!slug) continue;
        const level = VALID_CEFR.has(story.level) ? story.level : 'B1';
        const coverPath = story.coverUrl
          ? path.resolve(process.cwd(), '../web/public', story.coverUrl.replace(/^\//, ''))
          : null;
        const resolvedCoverUrl =
          coverPath && fs.existsSync(coverPath) ? story.coverUrl : null;

        const upsertText = await client.query(
          `INSERT INTO "Text" (
             "id", "slug", "title", "teaser", "topic", "languageCode",
             "level", "readingMinutes", "coverUrl", "isDaily", "paragraphs",
             "openQuestion", "openTargetWords", "openMinWords", "updatedAt"
           ) VALUES (
             gen_random_uuid(), $1, $2, $3, $4, $5,
             $6::"CefrLevel", $7, $8, $9, $10::text[],
             $11, $12::text[], $13, NOW()
           )
           ON CONFLICT ("slug") DO UPDATE SET
             "title" = EXCLUDED."title",
             "teaser" = EXCLUDED."teaser",
             "topic" = EXCLUDED."topic",
             "level" = EXCLUDED."level",
             "readingMinutes" = EXCLUDED."readingMinutes",
             "coverUrl" = COALESCE(EXCLUDED."coverUrl", "Text"."coverUrl"),
             "isDaily" = EXCLUDED."isDaily",
             "paragraphs" = EXCLUDED."paragraphs",
             "openQuestion" = EXCLUDED."openQuestion",
             "openTargetWords" = EXCLUDED."openTargetWords",
             "openMinWords" = EXCLUDED."openMinWords",
             "updatedAt" = NOW()
           RETURNING "id"`,
          [
            slug,
            story.title,
            story.teaser,
            story.topic,
            story.languageCode ?? 'en',
            level,
            story.readingMinutes ?? 3,
            resolvedCoverUrl,
            Boolean(story.isDaily),
            story.paragraphs ?? [],
            story.openPrompt?.question ?? null,
            story.openPrompt?.targetWords ?? [],
            story.openPrompt?.minWords ?? 20,
          ],
        );

        const textId = upsertText.rows[0].id;
        storyCount += 1;

        for (const entry of Object.values(story.glossary ?? {})) {
          const pos = VALID_POS.has(entry.partOfSpeech) ? entry.partOfSpeech : 'other';
          await client.query(
            `INSERT INTO "TextWord" (
               "id", "textId", "word", "lemma", "translation",
               "partOfSpeech", "explanation", "example"
             ) VALUES (
               gen_random_uuid(), $1, $2, $3, $4,
               $5::"PartOfSpeech", $6, $7
             )
             ON CONFLICT ("textId", "lemma") DO UPDATE SET
               "word" = EXCLUDED."word",
               "translation" = EXCLUDED."translation",
               "partOfSpeech" = EXCLUDED."partOfSpeech",
               "explanation" = EXCLUDED."explanation",
               "example" = EXCLUDED."example"`,
            [
              textId,
              entry.word,
              (entry.lemma ?? entry.word).toLowerCase(),
              entry.translation,
              pos,
              entry.explanation ?? '',
              entry.example ?? '',
            ],
          );
        }

        await client.query(`DELETE FROM "QuizQuestion" WHERE "textId" = $1`, [textId]);
        for (const [position, q] of (story.quiz ?? []).entries()) {
          await client.query(
            `INSERT INTO "QuizQuestion" (
               "id", "textId", "position", "question", "options", "correctIndex", "explanation"
             ) VALUES (gen_random_uuid(), $1, $2, $3, $4::text[], $5, $6)`,
            [
              textId,
              position,
              q.question,
              q.options ?? [],
              q.correctIndex ?? 0,
              q.explanation ?? '',
            ],
          );
        }
      }
    }
  }

  await client.query('COMMIT');
  console.log(
    `Loaded generated content from ${themeDirs.length} themes: ${lexemeCount} lexemes (${meaningCount} new meanings), ${packCount} packs, ${storyCount} stories.`,
  );
} catch (error) {
  await client.query('ROLLBACK');
  console.error(error);
  process.exitCode = 1;
} finally {
  await client.end();
}
