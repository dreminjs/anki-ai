-- CreateEnum
CREATE TYPE "WordAliasKind" AS ENUM ('FORM', 'TYPO');

-- CreateEnum
CREATE TYPE "WordFrequency" AS ENUM ('EVERYDAY', 'COMMON', 'RARE', 'ARCHAIC');

-- CreateEnum
CREATE TYPE "PartOfSpeech" AS ENUM ('noun', 'verb', 'adjective', 'adverb', 'phrase', 'other');

-- CreateTable
CREATE TABLE "Lexeme" (
    "id" UUID NOT NULL,
    "lemma" TEXT NOT NULL,
    "targetLanguageCode" TEXT NOT NULL,
    "nativeLanguageCode" TEXT NOT NULL,
    "frequency" "WordFrequency",
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lexeme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LexemeMeaning" (
    "id" UUID NOT NULL,
    "lexemeId" UUID NOT NULL,
    "word" TEXT NOT NULL,
    "translation" TEXT NOT NULL,
    "partOfSpeech" "PartOfSpeech" NOT NULL,
    "cefrLevel" "CefrLevel" NOT NULL,
    "explanation" TEXT NOT NULL,
    "explanationTranslation" TEXT NOT NULL,
    "synonyms" TEXT[],
    "example" TEXT NOT NULL,
    "exampleTranslation" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LexemeMeaning_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LexemeAlias" (
    "id" UUID NOT NULL,
    "rawInput" TEXT NOT NULL,
    "targetLanguageCode" TEXT NOT NULL,
    "nativeLanguageCode" TEXT NOT NULL,
    "kind" "WordAliasKind" NOT NULL,
    "correctedForm" TEXT NOT NULL,
    "lexemeId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LexemeAlias_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Lexeme_targetLanguageCode_nativeLanguageCode_lemma_key" ON "Lexeme"("targetLanguageCode", "nativeLanguageCode", "lemma");

-- CreateIndex
CREATE INDEX "LexemeMeaning_lexemeId_position_idx" ON "LexemeMeaning"("lexemeId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "LexemeAlias_targetLanguageCode_nativeLanguageCode_rawInput_key" ON "LexemeAlias"("targetLanguageCode", "nativeLanguageCode", "rawInput");

-- AddForeignKey
ALTER TABLE "LexemeMeaning" ADD CONSTRAINT "LexemeMeaning_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LexemeAlias" ADD CONSTRAINT "LexemeAlias_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme"("id") ON DELETE CASCADE ON UPDATE CASCADE;
