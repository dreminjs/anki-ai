import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { ClientProxyFactory, Transport } from '@nestjs/microservices';
import { firstValueFrom, timeout } from 'rxjs';
import { IMAGE_PATTERNS, IMAGE_QUEUE } from 'contracts';

const require = createRequire(import.meta.url);
const pg = require('pg');

function loadEnv() {
  const envPath = path.resolve(process.cwd(), '.env');
  const raw = fs.readFileSync(envPath, 'utf8');
  const env = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    env[key] = val;
  }
  return env;
}

function getArgValue(name, fallback) {
  const prefix = `--${name}=`;
  const found = process.argv.find((arg) => arg.startsWith(prefix));
  if (!found) return fallback;
  const num = Number(found.slice(prefix.length));
  return Number.isFinite(num) && num >= 0 ? num : fallback;
}

const hasFlag = (name) => process.argv.includes(`--${name}`);
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const LIMIT = getArgValue('limit', 25);
const DELAY_MS = getArgValue('delay', 1500);
const USER_ONLY = !hasFlag('all');
const DRY_RUN = hasFlag('dry-run');

async function main() {
  const fileEnv = loadEnv();
  const connectionString = process.env.DATABASE_URL ?? fileEnv.DATABASE_URL;
  const rmqUrl =
    process.env.RABBITMQ_URL ??
    process.env.RMQ_URL ??
    fileEnv.RABBITMQ_URL ??
    fileEnv.RMQ_URL;

  if (!connectionString) {
    throw new Error('DATABASE_URL not found in environment or apps/api/.env');
  }
  if (!DRY_RUN && !rmqUrl) {
    throw new Error('RABBITMQ_URL / RMQ_URL not found in environment or apps/api/.env');
  }

  const db = new pg.Client({ connectionString });
  await db.connect();

  const filterSql = USER_ONLY
    ? `AND EXISTS (SELECT 1 FROM "UserCard" uc WHERE uc."lexemeMeaningId" = m.id)`
    : '';

  const countRes = await db.query(
    `SELECT COUNT(*)::int AS total FROM "LexemeMeaning" m WHERE m."imageUrl" IS NULL ${filterSql}`,
  );
  const totalMissing = countRes.rows[0]?.total ?? 0;

  const { rows: meanings } = await db.query(
    `
    SELECT
      m.id,
      m.word,
      m.translation,
      m.example,
      m."partOfSpeech",
      l."targetLanguageCode"
    FROM "LexemeMeaning" m
    JOIN "Lexeme" l ON l.id = m."lexemeId"
    WHERE m."imageUrl" IS NULL ${filterSql}
    ORDER BY m.position ASC, m."createdAt" ASC
    LIMIT $1
    `,
    [LIMIT],
  );

  console.log(
    `Found ${totalMissing} meanings without imageUrl (${USER_ONLY ? 'user vocabulary only' : 'all meanings'}). Processing ${meanings.length} (limit=${LIMIT}, delay=${DELAY_MS}ms).`,
  );

  if (DRY_RUN || meanings.length === 0) {
    for (const m of meanings) {
      console.log(`  [dry-run] ${m.word} (${m.targetLanguageCode}) — ${m.translation}`);
    }
    await db.end();
    return;
  }

  const client = ClientProxyFactory.create({
    transport: Transport.RMQ,
    options: {
      urls: [rmqUrl],
      queue: IMAGE_QUEUE,
      queueOptions: { durable: true },
    },
  });

  await client.connect();

  let ok = 0;
  let failed = 0;

  try {
    for (let i = 0; i < meanings.length; i += 1) {
      const m = meanings[i];
      const prefix = `[${i + 1}/${meanings.length}] "${m.word}"`;

      try {
        const result = await firstValueFrom(
          client
            .send(IMAGE_PATTERNS.GENERATE_WORD_ILLUSTRATION, {
              word: m.word,
              meaning: m.translation,
              languageCode: m.targetLanguageCode,
              example: m.example || undefined,
              partOfSpeech: m.partOfSpeech,
              aspectRatio: '1:1',
            })
            .pipe(timeout(60_000)),
        );

        if (result?.url) {
          await db.query(
            `UPDATE "LexemeMeaning" SET "imageUrl" = $1 WHERE id = $2`,
            [result.url, m.id],
          );
          console.log(`${prefix} -> ${result.url}`);
          ok += 1;
        } else {
          console.warn(`${prefix} -> empty url`);
          failed += 1;
        }
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : typeof err === 'object' && err !== null
              ? JSON.stringify(err)
              : String(err);
        console.error(`${prefix} -> ERROR: ${msg}`);
        failed += 1;
      }

      if (i < meanings.length - 1 && DELAY_MS > 0) {
        await sleep(DELAY_MS);
      }
    }
  } finally {
    await client.close();
    await db.end();
  }

  console.log(
    `Done. Generated: ${ok}, Failed: ${failed}, Remaining: ${Math.max(0, totalMissing - ok)}`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
