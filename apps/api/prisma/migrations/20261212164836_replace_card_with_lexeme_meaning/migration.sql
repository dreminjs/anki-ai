/*
  Warnings:

  - You are about to drop the column `cardId` on the `CardPackCard` table. All the data in the column will be lost.
  - You are about to drop the column `cardId` on the `UserCard` table. All the data in the column will be lost.
  - You are about to drop the `Card` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[cardPackId,lexemeMeaningId]` on the table `CardPackCard` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[userLanguageId,lexemeMeaningId]` on the table `UserCard` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `lexemeMeaningId` to the `CardPackCard` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Card" DROP CONSTRAINT "Card_languageId_fkey";

-- DropForeignKey
ALTER TABLE "CardPackCard" DROP CONSTRAINT "CardPackCard_cardId_fkey";

-- DropForeignKey
ALTER TABLE "CardPackCard" DROP CONSTRAINT "CardPackCard_cardPackId_fkey";

-- DropForeignKey
ALTER TABLE "UserCard" DROP CONSTRAINT "UserCard_cardId_fkey";

-- AlterTable
ALTER TABLE "CardPackCard" DROP COLUMN "cardId",
ADD COLUMN     "lexemeMeaningId" UUID NOT NULL;

-- AlterTable
ALTER TABLE "UserCard" DROP COLUMN "cardId",
ADD COLUMN     "lexemeMeaningId" UUID;

-- DropTable
DROP TABLE "Card";

-- CreateIndex
CREATE UNIQUE INDEX "CardPackCard_cardPackId_lexemeMeaningId_key" ON "CardPackCard"("cardPackId", "lexemeMeaningId");

-- CreateIndex
CREATE UNIQUE INDEX "UserCard_userLanguageId_lexemeMeaningId_key" ON "UserCard"("userLanguageId", "lexemeMeaningId");

-- AddForeignKey
ALTER TABLE "CardPackCard" ADD CONSTRAINT "CardPackCard_lexemeMeaningId_fkey" FOREIGN KEY ("lexemeMeaningId") REFERENCES "LexemeMeaning"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardPackCard" ADD CONSTRAINT "CardPackCard_cardPackId_fkey" FOREIGN KEY ("cardPackId") REFERENCES "CardPack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCard" ADD CONSTRAINT "UserCard_lexemeMeaningId_fkey" FOREIGN KEY ("lexemeMeaningId") REFERENCES "LexemeMeaning"("id") ON DELETE SET NULL ON UPDATE CASCADE;
