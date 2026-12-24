-- AddForeignKey
ALTER TABLE "DailyQuestionAnswer"
ADD CONSTRAINT "DailyQuestionAnswer_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TextGenerationJob"
ADD CONSTRAINT "TextGenerationJob_userId_fkey"
FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
