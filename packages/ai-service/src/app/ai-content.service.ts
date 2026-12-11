import { Injectable, Logger } from '@nestjs/common';

import { buildStoryPrompt } from './prompts/story.prompt.js';
import { InjectAiService } from './ai-service.provider.js';
import type { AiService } from './app.interface.js';
import {
  buildDailyQuestionPrompt,
  buildTextQuestionPrompt,
} from './prompts/text-question.prompt.js';
import { buildLevelEvalPrompt } from './prompts/level-eval.prompt.js';
import { buildQuizPrompt } from './prompts/quiz.prompt.js';
import {
  StorySchema,
  QuizSchema,
  TextQuestionSchema,
  DailyQuestionSchema,
  LevelEvaluationSchema,
  TCheckCardCorrectnessResultDto,
  TCheckCardCorrectnessDto,
  CheckCardCorrectnessResultSchema,
} from 'types';
import type { TGenerateStoryDto } from 'contracts';
import { buildCheckWordPrompt } from './prompts/word.prompt.js';
@Injectable()
export class AiContentService {
  constructor(@InjectAiService() private readonly ai: AiService) {}

  private logger = new Logger(AiContentService.name)

  generateStory(params: TGenerateStoryDto) {
    const prompt = buildStoryPrompt({
      ...params,
      rangeWords: {
        down: 90,
        up: 180,
      },
    });
    return this.ai.generateJson({
      ...prompt,
      schema: StorySchema,
      temperature: 0.7,
    });
  }

  generateQuiz(text: string, level: string) {
    const prompt = buildQuizPrompt(text, level);
    return this.ai.generateJson({
      ...prompt,
      schema: QuizSchema,
      temperature: 0.2,
    });
  }

  generateTextQuestion(text: string, level: string) {
    const prompt = buildTextQuestionPrompt(text, level);
    return this.ai.generateJson({
      ...prompt,
      schema: TextQuestionSchema,
      temperature: 0.6,
    });
  }

  generateDailyQuestion(params: {
    level: string;
    interests: string[];
    timeOfDay: 'morning' | 'afternoon' | 'evening';
    targetWord?: string;
  }) {
    const prompt = buildDailyQuestionPrompt(params);
    return this.ai.generateJson({
      ...prompt,
      schema: DailyQuestionSchema,
      temperature: 0.8,
    });
  }

  evaluateEnglishLevel(userText: string, nativeLanguage = 'Russian') {
    const prompt = buildLevelEvalPrompt(userText, nativeLanguage);
    return this.ai.generateJson({
      ...prompt,
      schema: LevelEvaluationSchema,
      temperature: 0.15,
    });
  }

  async checkWordCorrectness(
    dto: TCheckCardCorrectnessDto,
  ): Promise<TCheckCardCorrectnessResultDto> {
    const prompt = buildCheckWordPrompt(
      dto.content,
      dto.targetLanguageCode,
      dto.nativeLanguageCode,
    );

    this.logger.log(prompt)

    return await this.ai.generateJson({
      ...prompt,
      schema: CheckCardCorrectnessResultSchema,
      temperature: 0.8,
    });
  }
}
