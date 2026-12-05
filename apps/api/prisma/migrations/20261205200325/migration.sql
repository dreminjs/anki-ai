/*
  Warnings:

  - You are about to drop the column `assessedAt` on the `UserInterest` table. All the data in the column will be lost.
  - You are about to drop the column `assessedLevel` on the `UserInterest` table. All the data in the column will be lost.
  - You are about to drop the column `levelProgress` on the `UserInterest` table. All the data in the column will be lost.
  - You are about to drop the column `selfReportedLevel` on the `UserInterest` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "UserInterest" DROP COLUMN "assessedAt",
DROP COLUMN "assessedLevel",
DROP COLUMN "levelProgress",
DROP COLUMN "selfReportedLevel";
