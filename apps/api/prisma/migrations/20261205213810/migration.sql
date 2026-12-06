/*
  Warnings:

  - You are about to drop the column `dailyNewWordsLimit` on the `UserLanguage` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[key]` on the table `CardPack` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `key` to the `CardPack` table without a default value. This is not possible if the table is not empty.
  - Added the required column `level` to the `CardPack` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `name` on the `CardPack` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.
  - Added the required column `dailyRepeatWordsLimit` to the `UserLanguage` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "CardPack" ADD COLUMN     "key" TEXT NOT NULL,
ADD COLUMN     "level" TEXT NOT NULL,
DROP COLUMN "name",
ADD COLUMN     "name" JSONB NOT NULL;

-- AlterTable
ALTER TABLE "UserLanguage" DROP COLUMN "dailyNewWordsLimit",
ADD COLUMN     "dailyRepeatWordsLimit" INTEGER NOT NULL,
ADD COLUMN     "selfAssessed" "CefrLevel" NOT NULL DEFAULT 'A1';

-- CreateIndex
CREATE UNIQUE INDEX "CardPack_key_key" ON "CardPack"("key");
