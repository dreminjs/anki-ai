/*
  Warnings:

  - You are about to drop the column `selfAssessed` on the `UserLanguage` table. All the data in the column will be lost.
  - Added the required column `selfReportedLevel` to the `UserLanguage` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "LevelConfidence" AS ENUM ('UNVERIFIED', 'PROVISIONAL', 'CONFIRMED');

-- AlterTable
ALTER TABLE "UserLanguage" DROP COLUMN "selfAssessed",
ADD COLUMN     "assessedLevel" "CefrLevel",
ADD COLUMN     "levelConfidence" "LevelConfidence" NOT NULL DEFAULT 'UNVERIFIED',
ADD COLUMN     "selfReportedLevel" "CefrLevel" NOT NULL;
