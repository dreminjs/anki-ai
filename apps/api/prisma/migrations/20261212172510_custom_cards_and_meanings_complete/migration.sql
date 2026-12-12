/*
  Warnings:

  - You are about to drop the column `wordForm` on the `UserCardExample` table. All the data in the column will be lost.

*/
-- DropForeignKey
ALTER TABLE "UserCardExample" DROP CONSTRAINT "UserCardExample_userCardId_fkey";

-- AlterTable
ALTER TABLE "Lexeme" ADD COLUMN     "meaningsComplete" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "UserCard" ADD COLUMN     "origin" "CardOrigin" NOT NULL DEFAULT 'MANUAL',
ADD COLUMN     "partOfSpeech" "PartOfSpeech";

-- AlterTable
ALTER TABLE "UserCardExample" DROP COLUMN "wordForm",
ADD COLUMN     "translation" TEXT;

-- AddForeignKey
ALTER TABLE "UserCardExample" ADD CONSTRAINT "UserCardExample_userCardId_fkey" FOREIGN KEY ("userCardId") REFERENCES "UserCard"("id") ON DELETE CASCADE ON UPDATE CASCADE;
