/*
  Warnings:

  - You are about to drop the column `nativeLanguageId` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `reminderTime` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `timezone` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `uiLocale` on the `User` table. All the data in the column will be lost.
  - You are about to drop the column `username` on the `User` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[email]` on the table `User` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `status` to the `UserCard` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "UserCardStatus" AS ENUM ('NEW', 'LEARNING', 'REVIEW');

-- CreateEnum
CREATE TYPE "CodeType" AS ENUM ('VERIFICATION_EMAIL');

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_nativeLanguageId_fkey";

-- AlterTable
ALTER TABLE "User" DROP COLUMN "nativeLanguageId",
DROP COLUMN "reminderTime",
DROP COLUMN "timezone",
DROP COLUMN "uiLocale",
DROP COLUMN "username";

-- AlterTable
ALTER TABLE "UserCard" ADD COLUMN     "lastSuccessDay" TIMESTAMP(3),
ADD COLUMN     "status" "UserCardStatus" NOT NULL,
ADD COLUMN     "successDays" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "UserInfo" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "nativeLanguageId" TEXT NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "uiLocale" TEXT NOT NULL DEFAULT 'ru',
    "reminderTime" TEXT,

    CONSTRAINT "UserInfo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationCode" (
    "id" TEXT NOT NULL,
    "type" "CodeType" NOT NULL,
    "code" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "VerificationCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "UserInfo_userId_key" ON "UserInfo"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationCode_userId_key" ON "VerificationCode"("userId");

-- CreateIndex
CREATE INDEX "VerificationCode_userId_type_idx" ON "VerificationCode"("userId", "type");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- AddForeignKey
ALTER TABLE "UserInfo" ADD CONSTRAINT "UserInfo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInfo" ADD CONSTRAINT "UserInfo_nativeLanguageId_fkey" FOREIGN KEY ("nativeLanguageId") REFERENCES "Language"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationCode" ADD CONSTRAINT "VerificationCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
