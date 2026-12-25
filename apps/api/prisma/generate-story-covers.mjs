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

const LIMIT = getArgValue('limit', 20);
const DELAY_MS = getArgValue('delay', 1500);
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

  const countRes = await db.query(
    `SELECT COUNT(*)::int AS total FROM "Text" WHERE "coverUrl" IS NULL`,
  );
  const totalMissing = countRes.rows[0]?.total ?? 0;

  const { rows: stories } = await db.query(
    `
    SELECT id, slug, title, teaser, topic, level
    FROM "Text"
    WHERE "coverUrl" IS NULL
    ORDER BY "isDaily" DESC, "viewsCount" DESC, "createdAt" ASC
    LIMIT $1
    `,
    [LIMIT],
  );

  console.log(
    `Found ${totalMissing} stories without coverUrl. Processing ${stories.length} (limit=${LIMIT}, delay=${DELAY_MS}ms).`,
  );

  if (DRY_RUN || stories.length === 0) {
    for (const s of stories) {
      console.log(`  [dry-run] ${s.title} (${s.level}) — ${s.topic}`);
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
    for (let i = 0; i < stories.length; i += 1) {
      const s = stories[i];
      const prefix = `[${i + 1}/${stories.length}] "${s.title}"`;

      try {
        const result = await firstValueFrom(
          client
            .send(IMAGE_PATTERNS.GENERATE_STORY_COVER, {
              storyId: s.id,
              title: s.title,
              summary: s.teaser || s.topic || s.title,
              level: s.level,
              mood: s.topic || undefined,
              aspectRatio: '16:9',
            })
            .pipe(timeout(60_000)),
        );

        if (result?.url) {
          await db.query(
            `UPDATE "Text" SET "coverUrl" = $1 WHERE id = $2`,
            [result.url, s.id],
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

      if (i < stories.length - 1 && DELAY_MS > 0) {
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
