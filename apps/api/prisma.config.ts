import { existsSync } from "node:fs";
import path from "node:path";
import { loadEnvFile } from "node:process";
// @ts-ignore

import { defineConfig } from "prisma/config";
if (existsSync(".env")) {
  loadEnvFile(".env");
}
export default defineConfig({
  schema: path.join("prisma/"),
  migrations: {
    seed: "npx jiti prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
