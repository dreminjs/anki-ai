-- CreateEnum
CREATE TYPE "TextReactionType" AS ENUM ('LOVE', 'USEFUL', 'TOO_EASY', 'TOO_HARD');

-- AlterTable
ALTER TABLE "TextProgress"
ADD COLUMN "isFavorite" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "reaction" "TextReactionType";

-- CreateIndex
CREATE INDEX "TextProgress_userId_isFavorite_idx" ON "TextProgress"("userId", "isFavorite");

-- CreateIndex
CREATE INDEX "TextProgress_textId_reaction_idx" ON "TextProgress"("textId", "reaction");
