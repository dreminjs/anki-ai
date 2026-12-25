-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "CardOrigin" AS ENUM ('PACK', 'AI_CONTEXT', 'MANUAL');

-- CreateEnum
CREATE TYPE "SwipeDirection" AS ENUM ('LEFT', 'RIGHT');

-- CreateEnum
CREATE TYPE "InputCardKind" AS ENUM ('SWIPE', 'AUTO_TYPED');

-- CreateEnum
CREATE TYPE "UserCardStatus" AS ENUM ('NEW', 'LEARNING', 'REVIEW');

-- CreateEnum
CREATE TYPE "WordAliasKind" AS ENUM ('FORM', 'TYPO');

-- CreateEnum
CREATE TYPE "WordFrequency" AS ENUM ('EVERYDAY', 'COMMON', 'RARE', 'ARCHAIC');

-- CreateEnum
CREATE TYPE "PartOfSpeech" AS ENUM ('noun', 'verb', 'adjective', 'adverb', 'phrase', 'other');

-- CreateEnum
CREATE TYPE "LexemeAuditTrigger" AS ENUM ('SCHEDULED_AUDIT', 'USER_REPORT');

-- CreateEnum
CREATE TYPE "LexemeAuditStatus" AS ENUM ('OK', 'APPLIED', 'NEEDS_REVIEW', 'REJECTED');

-- CreateEnum
CREATE TYPE "AuditConfidence" AS ENUM ('HIGH', 'MEDIUM', 'LOW');

-- CreateEnum
CREATE TYPE "LevelEventType" AS ENUM ('WORD_GRADUATED', 'WORD_USED_IN_WRITING', 'QUIZ_PASSED', 'WRITTEN_ANSWER');

-- CreateEnum
CREATE TYPE "LevelAssessmentKind" AS ENUM ('INITIAL_CALIBRATION', 'PERIODIC_CHECKPOINT', 'LEVEL_UP_CHECK');

-- CreateEnum
CREATE TYPE "AnswerReviewStatus" AS ENUM ('PENDING', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "TextProgressStatus" AS ENUM ('UNREAD', 'PASSED');

-- CreateEnum
CREATE TYPE "TextReactionType" AS ENUM ('LOVE', 'USEFUL', 'TOO_EASY', 'TOO_HARD');

-- CreateEnum
CREATE TYPE "TextJobStatus" AS ENUM ('PENDING', 'PROCESSING', 'READY', 'FAILED');

-- CreateEnum
CREATE TYPE "CardState" AS ENUM ('NEW', 'LEARNING', 'REVIEW', 'RELEARNING');

-- CreateEnum
CREATE TYPE "CodeType" AS ENUM ('VERIFICATION_EMAIL');

-- CreateEnum
CREATE TYPE "LevelConfidence" AS ENUM ('UNVERIFIED', 'PROVISIONAL', 'CONFIRMED');

-- CreateEnum
CREATE TYPE "CefrLevel" AS ENUM ('A1', 'A2', 'B1', 'B2', 'C1', 'C2');

-- CreateTable
CREATE TABLE "UserCardExample" (
    "id" UUID NOT NULL,
    "sentence" TEXT NOT NULL,
    "translation" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "userCardId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserCardExample_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CardPackCard" (
    "id" UUID NOT NULL,
    "lexemeMeaningId" UUID NOT NULL,
    "cardPackId" UUID NOT NULL,

    CONSTRAINT "CardPackCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CardPack" (
    "id" UUID NOT NULL,
    "name" JSONB NOT NULL,
    "key" TEXT NOT NULL,
    "level" TEXT NOT NULL,
    "coverUrl" TEXT,
    "categoryTag" TEXT,
    "interestId" UUID NOT NULL,
    "languageId" UUID NOT NULL,

    CONSTRAINT "CardPack_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CardReview" (
    "id" UUID NOT NULL,
    "grade" INTEGER NOT NULL,
    "inputKind" "InputCardKind" NOT NULL,
    "swipeDir" "SwipeDirection",
    "answerMs" INTEGER,
    "clientEventId" UUID,
    "ruleVersion" INTEGER NOT NULL DEFAULT 1,
    "userCardId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" UUID NOT NULL,

    CONSTRAINT "CardReview_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InterestCategory" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "key" TEXT NOT NULL,

    CONSTRAINT "InterestCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Interest" (
    "id" UUID NOT NULL,
    "name" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "interestCategoryId" UUID NOT NULL,

    CONSTRAINT "Interest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Language" (
    "id" UUID NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Language_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lexeme" (
    "id" UUID NOT NULL,
    "lemma" TEXT NOT NULL,
    "targetLanguageCode" TEXT NOT NULL,
    "nativeLanguageCode" TEXT NOT NULL,
    "frequency" "WordFrequency",
    "meaningsComplete" BOOLEAN NOT NULL DEFAULT false,
    "wordBreakdown" JSONB,
    "auditedAt" TIMESTAMP(3),
    "auditVersion" INTEGER NOT NULL DEFAULT 0,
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
    "ipa" TEXT,
    "audioUrl" TEXT,
    "imageUrl" TEXT,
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

-- CreateTable
CREATE TABLE "LexemeAuditLog" (
    "id" UUID NOT NULL,
    "lexemeId" UUID NOT NULL,
    "trigger" "LexemeAuditTrigger" NOT NULL,
    "status" "LexemeAuditStatus" NOT NULL,
    "confidence" "AuditConfidence",
    "reason" TEXT,
    "beforeJson" JSONB,
    "afterJson" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LexemeAuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LevelEvent" (
    "id" UUID NOT NULL,
    "userLanguageId" UUID NOT NULL,
    "type" "LevelEventType" NOT NULL,
    "occurrence" INTEGER NOT NULL DEFAULT 1,
    "points" DOUBLE PRECISION NOT NULL,
    "ruleVersion" INTEGER NOT NULL DEFAULT 1,
    "referenceId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LevelEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LevelAssessment" (
    "id" UUID NOT NULL,
    "userLanguageId" UUID NOT NULL,
    "kind" "LevelAssessmentKind" NOT NULL,
    "previousLevel" "CefrLevel" NOT NULL,
    "assessedCefr" "CefrLevel" NOT NULL,
    "confidence" "LevelConfidence" NOT NULL,
    "activeChannels" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "bandStats" JSONB NOT NULL DEFAULT '{}',
    "quizAvgScore" DOUBLE PRECISION,
    "scores" JSONB NOT NULL DEFAULT '{}',
    "verdictSummary" TEXT NOT NULL,
    "acknowledgedAt" TIMESTAMP(3),
    "ruleVersion" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LevelAssessment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VocabCheck" (
    "id" UUID NOT NULL,
    "userLanguageId" UUID NOT NULL,
    "resultByBand" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VocabCheck_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyQuestion" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "question" TEXT NOT NULL,
    "level" "CefrLevel" NOT NULL,
    "languageCode" TEXT NOT NULL DEFAULT 'en',
    "starterHint" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DailyQuestionAnswer" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "questionId" UUID NOT NULL,
    "answer" TEXT NOT NULL,
    "wordCount" INTEGER NOT NULL,
    "status" "AnswerReviewStatus" NOT NULL DEFAULT 'PENDING',
    "feedback" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DailyQuestionAnswer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Text" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "teaser" TEXT NOT NULL,
    "topic" TEXT NOT NULL,
    "languageCode" TEXT NOT NULL DEFAULT 'en',
    "level" "CefrLevel" NOT NULL,
    "readingMinutes" INTEGER NOT NULL DEFAULT 3,
    "coverUrl" TEXT,
    "isDaily" BOOLEAN NOT NULL DEFAULT false,
    "viewsCount" INTEGER NOT NULL DEFAULT 0,
    "paragraphs" TEXT[],
    "openQuestion" TEXT,
    "openTargetWords" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "openMinWords" INTEGER NOT NULL DEFAULT 20,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Text_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TextWord" (
    "id" UUID NOT NULL,
    "textId" UUID NOT NULL,
    "lexemeMeaningId" UUID,
    "word" TEXT NOT NULL,
    "lemma" TEXT NOT NULL,
    "translation" TEXT NOT NULL,
    "partOfSpeech" "PartOfSpeech" NOT NULL DEFAULT 'other',
    "explanation" TEXT NOT NULL,
    "example" TEXT NOT NULL,

    CONSTRAINT "TextWord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TextGenerationJob" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "lexemeMeaningIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "level" "CefrLevel" NOT NULL,
    "topic" TEXT NOT NULL,
    "status" "TextJobStatus" NOT NULL DEFAULT 'PENDING',
    "textId" UUID,
    "error" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TextGenerationJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QuizQuestion" (
    "id" UUID NOT NULL,
    "textId" UUID NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "question" TEXT NOT NULL,
    "options" TEXT[],
    "correctIndex" INTEGER NOT NULL,
    "explanation" TEXT NOT NULL,

    CONSTRAINT "QuizQuestion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TextProgress" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "textId" UUID NOT NULL,
    "status" "TextProgressStatus" NOT NULL DEFAULT 'UNREAD',
    "bestScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "failedAttempts" INTEGER NOT NULL DEFAULT 0,
    "cooldownUntil" TIMESTAMP(3),
    "passedAt" TIMESTAMP(3),
    "lastViewedAt" TIMESTAMP(3),
    "isFavorite" BOOLEAN NOT NULL DEFAULT false,
    "reaction" "TextReactionType",
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TextProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Token" (
    "id" UUID NOT NULL,
    "token" TEXT NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "Token_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "User" (
    "id" UUID NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "emailConfirmed" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserInfo" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "username" TEXT NOT NULL,
    "affectionateName" TEXT,
    "nativeLanguageId" UUID NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'UTC',
    "uiLocale" TEXT NOT NULL DEFAULT 'ru',
    "reminderTime" TEXT,

    CONSTRAINT "UserInfo_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserCard" (
    "id" UUID NOT NULL,
    "meaning" TEXT NOT NULL,
    "word" TEXT NOT NULL,
    "partOfSpeech" "PartOfSpeech",
    "origin" "CardOrigin" NOT NULL DEFAULT 'MANUAL',
    "successDays" INTEGER NOT NULL DEFAULT 0,
    "status" "UserCardStatus" NOT NULL,
    "lastSuccessDay" TIMESTAMP(3),
    "state" "CardState" NOT NULL DEFAULT 'NEW',
    "due" TIMESTAMP(3),
    "stability" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "difficulty" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "elapsedDays" INTEGER NOT NULL DEFAULT 0,
    "scheduledDays" INTEGER NOT NULL DEFAULT 0,
    "reps" INTEGER NOT NULL DEFAULT 0,
    "lapses" INTEGER NOT NULL DEFAULT 0,
    "lastReview" TIMESTAMP(3),
    "introducedAt" TIMESTAMP(3),
    "selfMarkedKnown" BOOLEAN NOT NULL DEFAULT false,
    "knownVerifiedAt" TIMESTAMP(3),
    "isExcluded" BOOLEAN NOT NULL DEFAULT false,
    "userId" UUID NOT NULL,
    "languageId" UUID NOT NULL,
    "userLanguageId" UUID NOT NULL,
    "lexemeMeaningId" UUID,

    CONSTRAINT "UserCard_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserLanguage" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "languageId" UUID NOT NULL,
    "selfReportedLevel" "CefrLevel" NOT NULL,
    "assessedLevel" "CefrLevel",
    "levelConfidence" "LevelConfidence" NOT NULL DEFAULT 'UNVERIFIED',
    "levelPoints" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "calibrationTarget" INTEGER NOT NULL DEFAULT 5,
    "calibrationCompleted" INTEGER NOT NULL DEFAULT 0,
    "streakDays" INTEGER NOT NULL DEFAULT 0,
    "streakFreezesLeft" INTEGER NOT NULL DEFAULT 2,
    "lastActiveDay" TIMESTAMP(3),
    "dailyRepeatWordsLimit" INTEGER NOT NULL,

    CONSTRAINT "UserLanguage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserInterest" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "interestId" UUID NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserInterest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationCode" (
    "id" UUID NOT NULL,
    "type" "CodeType" NOT NULL,
    "code" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "userId" UUID NOT NULL,

    CONSTRAINT "VerificationCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "CardPackCard_cardPackId_lexemeMeaningId_key" ON "CardPackCard"("cardPackId", "lexemeMeaningId");

-- CreateIndex
CREATE UNIQUE INDEX "CardPack_key_key" ON "CardPack"("key");

-- CreateIndex
CREATE UNIQUE INDEX "CardReview_clientEventId_key" ON "CardReview"("clientEventId");

-- CreateIndex
CREATE INDEX "CardReview_userId_createdAt_idx" ON "CardReview"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "CardReview_userCardId_createdAt_idx" ON "CardReview"("userCardId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Language_code_key" ON "Language"("code");

-- CreateIndex
CREATE INDEX "Lexeme_targetLanguageCode_nativeLanguageCode_auditVersion_a_idx" ON "Lexeme"("targetLanguageCode", "nativeLanguageCode", "auditVersion", "auditedAt");

-- CreateIndex
CREATE UNIQUE INDEX "Lexeme_targetLanguageCode_nativeLanguageCode_lemma_key" ON "Lexeme"("targetLanguageCode", "nativeLanguageCode", "lemma");

-- CreateIndex
CREATE INDEX "LexemeMeaning_lexemeId_position_idx" ON "LexemeMeaning"("lexemeId", "position");

-- CreateIndex
CREATE UNIQUE INDEX "LexemeAlias_targetLanguageCode_nativeLanguageCode_rawInput_key" ON "LexemeAlias"("targetLanguageCode", "nativeLanguageCode", "rawInput");

-- CreateIndex
CREATE INDEX "LexemeAuditLog_lexemeId_createdAt_idx" ON "LexemeAuditLog"("lexemeId", "createdAt");

-- CreateIndex
CREATE INDEX "LexemeAuditLog_status_createdAt_idx" ON "LexemeAuditLog"("status", "createdAt");

-- CreateIndex
CREATE INDEX "LevelEvent_userLanguageId_createdAt_idx" ON "LevelEvent"("userLanguageId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "LevelEvent_userLanguageId_type_referenceId_key" ON "LevelEvent"("userLanguageId", "type", "referenceId");

-- CreateIndex
CREATE INDEX "LevelAssessment_userLanguageId_createdAt_idx" ON "LevelAssessment"("userLanguageId", "createdAt");

-- CreateIndex
CREATE INDEX "VocabCheck_userLanguageId_createdAt_idx" ON "VocabCheck"("userLanguageId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "DailyQuestion_slug_key" ON "DailyQuestion"("slug");

-- CreateIndex
CREATE INDEX "DailyQuestionAnswer_userId_createdAt_idx" ON "DailyQuestionAnswer"("userId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "Text_slug_key" ON "Text"("slug");

-- CreateIndex
CREATE INDEX "Text_languageCode_viewsCount_idx" ON "Text"("languageCode", "viewsCount");

-- CreateIndex
CREATE INDEX "TextWord_lexemeMeaningId_idx" ON "TextWord"("lexemeMeaningId");

-- CreateIndex
CREATE UNIQUE INDEX "TextWord_textId_lemma_key" ON "TextWord"("textId", "lemma");

-- CreateIndex
CREATE INDEX "TextGenerationJob_userId_status_idx" ON "TextGenerationJob"("userId", "status");

-- CreateIndex
CREATE INDEX "QuizQuestion_textId_position_idx" ON "QuizQuestion"("textId", "position");

-- CreateIndex
CREATE INDEX "TextProgress_userId_isFavorite_idx" ON "TextProgress"("userId", "isFavorite");

-- CreateIndex
CREATE INDEX "TextProgress_userId_lastViewedAt_idx" ON "TextProgress"("userId", "lastViewedAt");

-- CreateIndex
CREATE INDEX "TextProgress_textId_reaction_idx" ON "TextProgress"("textId", "reaction");

-- CreateIndex
CREATE UNIQUE INDEX "TextProgress_userId_textId_key" ON "TextProgress"("userId", "textId");

-- CreateIndex
CREATE UNIQUE INDEX "Token_userId_key" ON "Token"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "UserInfo_userId_key" ON "UserInfo"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserInfo_nativeLanguageId_key" ON "UserInfo"("nativeLanguageId");

-- CreateIndex
CREATE INDEX "UserCard_userId_due_idx" ON "UserCard"("userId", "due");

-- CreateIndex
CREATE INDEX "UserCard_userLanguageId_isExcluded_idx" ON "UserCard"("userLanguageId", "isExcluded");

-- CreateIndex
CREATE UNIQUE INDEX "UserCard_userLanguageId_lexemeMeaningId_key" ON "UserCard"("userLanguageId", "lexemeMeaningId");

-- CreateIndex
CREATE UNIQUE INDEX "VerificationCode_userId_key" ON "VerificationCode"("userId");

-- CreateIndex
CREATE INDEX "VerificationCode_userId_type_idx" ON "VerificationCode"("userId", "type");

-- AddForeignKey
ALTER TABLE "UserCardExample" ADD CONSTRAINT "UserCardExample_userCardId_fkey" FOREIGN KEY ("userCardId") REFERENCES "UserCard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardPackCard" ADD CONSTRAINT "CardPackCard_lexemeMeaningId_fkey" FOREIGN KEY ("lexemeMeaningId") REFERENCES "LexemeMeaning"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardPackCard" ADD CONSTRAINT "CardPackCard_cardPackId_fkey" FOREIGN KEY ("cardPackId") REFERENCES "CardPack"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardPack" ADD CONSTRAINT "CardPack_interestId_fkey" FOREIGN KEY ("interestId") REFERENCES "Interest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardPack" ADD CONSTRAINT "CardPack_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardReview" ADD CONSTRAINT "CardReview_userCardId_fkey" FOREIGN KEY ("userCardId") REFERENCES "UserCard"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CardReview" ADD CONSTRAINT "CardReview_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Interest" ADD CONSTRAINT "Interest_interestCategoryId_fkey" FOREIGN KEY ("interestCategoryId") REFERENCES "InterestCategory"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LexemeMeaning" ADD CONSTRAINT "LexemeMeaning_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LexemeAlias" ADD CONSTRAINT "LexemeAlias_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LexemeAuditLog" ADD CONSTRAINT "LexemeAuditLog_lexemeId_fkey" FOREIGN KEY ("lexemeId") REFERENCES "Lexeme"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LevelEvent" ADD CONSTRAINT "LevelEvent_userLanguageId_fkey" FOREIGN KEY ("userLanguageId") REFERENCES "UserLanguage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LevelAssessment" ADD CONSTRAINT "LevelAssessment_userLanguageId_fkey" FOREIGN KEY ("userLanguageId") REFERENCES "UserLanguage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VocabCheck" ADD CONSTRAINT "VocabCheck_userLanguageId_fkey" FOREIGN KEY ("userLanguageId") REFERENCES "UserLanguage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyQuestionAnswer" ADD CONSTRAINT "DailyQuestionAnswer_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DailyQuestionAnswer" ADD CONSTRAINT "DailyQuestionAnswer_questionId_fkey" FOREIGN KEY ("questionId") REFERENCES "DailyQuestion"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TextWord" ADD CONSTRAINT "TextWord_textId_fkey" FOREIGN KEY ("textId") REFERENCES "Text"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TextWord" ADD CONSTRAINT "TextWord_lexemeMeaningId_fkey" FOREIGN KEY ("lexemeMeaningId") REFERENCES "LexemeMeaning"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TextGenerationJob" ADD CONSTRAINT "TextGenerationJob_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QuizQuestion" ADD CONSTRAINT "QuizQuestion_textId_fkey" FOREIGN KEY ("textId") REFERENCES "Text"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TextProgress" ADD CONSTRAINT "TextProgress_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TextProgress" ADD CONSTRAINT "TextProgress_textId_fkey" FOREIGN KEY ("textId") REFERENCES "Text"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Token" ADD CONSTRAINT "Token_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInfo" ADD CONSTRAINT "UserInfo_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInfo" ADD CONSTRAINT "UserInfo_nativeLanguageId_fkey" FOREIGN KEY ("nativeLanguageId") REFERENCES "Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCard" ADD CONSTRAINT "UserCard_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCard" ADD CONSTRAINT "UserCard_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCard" ADD CONSTRAINT "UserCard_userLanguageId_fkey" FOREIGN KEY ("userLanguageId") REFERENCES "UserLanguage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserCard" ADD CONSTRAINT "UserCard_lexemeMeaningId_fkey" FOREIGN KEY ("lexemeMeaningId") REFERENCES "LexemeMeaning"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserLanguage" ADD CONSTRAINT "UserLanguage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserLanguage" ADD CONSTRAINT "UserLanguage_languageId_fkey" FOREIGN KEY ("languageId") REFERENCES "Language"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInterest" ADD CONSTRAINT "UserInterest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserInterest" ADD CONSTRAINT "UserInterest_interestId_fkey" FOREIGN KEY ("interestId") REFERENCES "Interest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationCode" ADD CONSTRAINT "VerificationCode_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

