-- AlterTable
ALTER TABLE "Text"
ADD COLUMN "viewsCount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "TextProgress"
ADD COLUMN "lastViewedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Text_languageCode_viewsCount_idx" ON "Text"("languageCode", "viewsCount");

-- CreateIndex
CREATE INDEX "TextProgress_userId_lastViewedAt_idx" ON "TextProgress"("userId", "lastViewedAt");
