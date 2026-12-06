/*
  Warnings:

  - Added the required column `languageId` to the `CardPack` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "CardPack" ADD COLUMN     "languageId" TEXT NOT NULL;

-- AddForeignKey
ALTER TABLE "CardPack" ADD CONSTRAINT "CardPack_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
