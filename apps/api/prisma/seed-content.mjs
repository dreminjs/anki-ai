import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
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

function evalExportedArray(filePath, exportName) {
  const raw = fs.readFileSync(filePath, 'utf8');
  const cleaned = raw
    .replace(/^import[\s\S]*?;$/gm, '')
    .replace(
      new RegExp(`export const ${exportName}\\s*:[^=]+=` ),
      `globalThis.__DATA =`,
    )
    .replace(new RegExp(`export const ${exportName}\\s*=`), `globalThis.__DATA =`)
    .replace(/^export\s+/gm, '');

  const context = { globalThis: {} };
  vm.runInNewContext(cleaned, context);
  if (!Array.isArray(context.globalThis.__DATA)) {
    throw new Error(`Failed to extract ${exportName} from ${filePath}`);
  }
  return context.globalThis.__DATA;
}

const databaseUrl = loadEnvDatabaseUrl();
const storiesPath = path.resolve(
  process.cwd(),
  '../web/src/modules/stories/helpers/stories.mock.ts',
);
const homeMockPath = path.resolve(
  process.cwd(),
  '../web/src/modules/home/helpers/home.mock.ts',
);

const stories = evalExportedArray(storiesPath, 'SAMPLE_STORIES');
const questionsRaw = fs.readFileSync(homeMockPath, 'utf8');
const qMatch = questionsRaw.match(
  /export const PREFETCHED_DAILY_QUESTIONS[^=]*=\s*(\[[\s\S]*?\n\]);/,
);
if (!qMatch) {
  throw new Error('Could not locate PREFETCHED_DAILY_QUESTIONS');
}
const questions = vm.runInNewContext(`(${qMatch[1]})`);

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();

try {
  await client.query('BEGIN');

  for (const story of stories) {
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
         "coverUrl" = EXCLUDED."coverUrl",
         "isDaily" = EXCLUDED."isDaily",
         "paragraphs" = EXCLUDED."paragraphs",
         "openQuestion" = EXCLUDED."openQuestion",
         "openTargetWords" = EXCLUDED."openTargetWords",
         "openMinWords" = EXCLUDED."openMinWords",
         "updatedAt" = NOW()
       RETURNING "id"`,
      [
        story.id,
        story.title,
        story.teaser,
        story.topic,
        story.languageCode ?? 'en',
        story.level,
        story.readingMinutes ?? 3,
        story.coverUrl ?? null,
        Boolean(story.isDaily),
        story.paragraphs ?? [],
        story.openPrompt?.question ?? null,
        story.openPrompt?.targetWords ?? [],
        story.openPrompt?.minWords ?? 20,
      ],
    );

    const textId = upsertText.rows[0].id;

    // Seed glossary words
    const glossaryEntries = Object.values(story.glossary ?? {});
    for (const entry of glossaryEntries) {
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
          entry.lemma,
          entry.translation,
          entry.partOfSpeech ?? 'other',
          entry.explanation,
          entry.example,
        ],
      );
    }

    // Replace quiz questions cleanly for idempotency
    await client.query(`DELETE FROM "QuizQuestion" WHERE "textId" = $1`, [
      textId,
    ]);
    const quiz = story.quiz ?? [];
    for (let i = 0; i < quiz.length; i += 1) {
      const q = quiz[i];
      await client.query(
        `INSERT INTO "QuizQuestion" (
           "id", "textId", "position", "question", "options", "correctIndex", "explanation"
         ) VALUES (
           gen_random_uuid(), $1, $2, $3, $4::text[], $5, $6
         )`,
        [textId, i, q.question, q.options, q.correctIndex, q.explanation],
      );
    }
  }

  for (const q of questions) {
    await client.query(
      `INSERT INTO "DailyQuestion" ("id", "slug", "question", "level", "languageCode")
       VALUES (gen_random_uuid(), $1, $2, $3::"CefrLevel", 'en')
       ON CONFLICT ("slug") DO UPDATE SET
         "question" = EXCLUDED."question",
         "level" = EXCLUDED."level"`,
      [q.id, q.question, q.level],
    );
  }

  await client.query('COMMIT');
  console.log(
    `Seeded ${stories.length} stories and ${questions.length} daily questions.`,
  );
} catch (err) {
  await client.query('ROLLBACK');
  console.error(err);
  process.exit(1);
} finally {
  await client.end();
}
