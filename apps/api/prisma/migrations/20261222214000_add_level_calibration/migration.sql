-- CreateEnum
CREATE TYPE "LevelAssessmentKind" AS ENUM ('INITIAL_CALIBRATION', 'PERIODIC_CHECKPOINT', 'LEVEL_UP_CHECK');

-- AlterTable
ALTER TABLE "UserLanguage"
ADD COLUMN "calibrationTarget" INTEGER NOT NULL DEFAULT 5,
ADD COLUMN "calibrationCompleted" INTEGER NOT NULL DEFAULT 0;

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

-- CreateIndex
CREATE INDEX "LevelAssessment_userLanguageId_createdAt_idx" ON "LevelAssessment"("userLanguageId", "createdAt");

-- AddForeignKey
ALTER TABLE "LevelAssessment" ADD CONSTRAINT "LevelAssessment_userLanguageId_fkey" FOREIGN KEY ("userLanguageId") REFERENCES "UserLanguage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
