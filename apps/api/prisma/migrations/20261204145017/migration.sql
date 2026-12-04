/*
  Warnings:

  - You are about to drop the `Card` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CardPack` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `CardPackCard` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Interest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Language` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Token` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `User` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserCard` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserInterest` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `UserLanguage` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Card" DROP CONSTRAINT "Card_languageId_fkey";

-- DropForeignKey
ALTER TABLE "CardPack" DROP CONSTRAINT "CardPack_interestId_fkey";

-- DropForeignKey
ALTER TABLE "CardPackCard" DROP CONSTRAINT "CardPackCard_cardId_fkey";

-- DropForeignKey
ALTER TABLE "CardPackCard" DROP CONSTRAINT "CardPackCard_cardPackId_fkey";

-- DropForeignKey
ALTER TABLE "Token" DROP CONSTRAINT "Token_userId_fkey";

-- DropForeignKey
ALTER TABLE "User" DROP CONSTRAINT "User_nativeLanguageId_fkey";

-- DropForeignKey
ALTER TABLE "UserCard" DROP CONSTRAINT "UserCard_cardId_fkey";

-- DropForeignKey
ALTER TABLE "UserCard" DROP CONSTRAINT "UserCard_languageId_fkey";

-- DropForeignKey
ALTER TABLE "UserCard" DROP CONSTRAINT "UserCard_userLanguageId_fkey";

-- DropForeignKey
ALTER TABLE "UserInterest" DROP CONSTRAINT "UserInterest_interestId_fkey";

-- DropForeignKey
ALTER TABLE "UserInterest" DROP CONSTRAINT "UserInterest_userId_fkey";

-- DropForeignKey
ALTER TABLE "UserLanguage" DROP CONSTRAINT "UserLanguage_languageId_fkey";

-- DropForeignKey
ALTER TABLE "UserLanguage" DROP CONSTRAINT "UserLanguage_userId_fkey";

-- DropTable
DROP TABLE "Card";

-- DropTable
DROP TABLE "CardPack";

-- DropTable
DROP TABLE "CardPackCard";

-- DropTable
DROP TABLE "Interest";

-- DropTable
DROP TABLE "Language";

-- DropTable
DROP TABLE "Token";

-- DropTable
DROP TABLE "User";

-- DropTable
DROP TABLE "UserCard";

-- DropTable
DROP TABLE "UserInterest";

-- DropTable
DROP TABLE "UserLanguage";

-- DropEnum
DROP TYPE "CardOrigin";

-- DropEnum
DROP TYPE "CefrLevel";
