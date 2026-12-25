-- AlterTable
ALTER TABLE "UserCard" ADD COLUMN IF NOT EXISTS "isExcluded" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "CardPack" ADD COLUMN IF NOT EXISTS "coverUrl" TEXT;
ALTER TABLE "CardPack" ADD COLUMN IF NOT EXISTS "categoryTag" TEXT;

-- CreateIndex
CREATE INDEX IF NOT EXISTS "UserCard_userLanguageId_isExcluded_idx" ON "UserCard"("userLanguageId", "isExcluded");
