import { Injectable, Logger } from '@nestjs/common';

import { buildStoryPrompt } from './prompts/story.prompt.js';
import { InjectAiService } from './ai-service.provider.js';
import type { AiService } from './app.interface.js';
import {
  buildDailyQuestionPrompt,
  buildTextQuestionPrompt,
} from './prompts/text-question.prompt.js';
import {
  buildBatchLevelEvalPrompt,
  buildLevelEvalPrompt,
} from './prompts/level-eval.prompt.js';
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
import {
  AuditLexemeResultSchema,
  EvaluateLevelBatchResultSchema,
  GenerateAffectionateNameResultSchema,
  RephraseTranslationResultSchema,
  type TAuditLexemeDto,
  type TAuditLexemeResult,
  type TEvaluateLevelBatchDto,
  type TEvaluateLevelBatchResult,
  type TEvaluateLevelDto,
  type TGenerateAffectionateNameDto,
  type TGenerateAffectionateNameResult,
  type TGenerateStoryDto,
  type TRephraseTranslationDto,
  type TRephraseTranslationResult,
} from 'contracts';
import { buildCheckWordPrompt } from './prompts/word.prompt.js';
import { buildAffectionateNamePrompt } from './prompts/affectionate-name.prompt.js';
import { buildRephraseTranslationPrompt } from './prompts/rephrase-translation.prompt.js';
import { buildAuditLexemePrompt } from './prompts/audit-lexeme.prompt.js';
@Injectable()
export class AiContentService {
  constructor(@InjectAiService() private readonly ai: AiService) { }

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

  evaluateEnglishLevel(
    userText: string,
    nativeLanguage = 'Russian',
    context?: Pick<TEvaluateLevelDto, 'question' | 'targetWords' | 'currentLevel'>,
  ) {
    const prompt = buildLevelEvalPrompt(userText, nativeLanguage, context);
    return this.ai.generateJson({
      ...prompt,
      schema: LevelEvaluationSchema,
      temperature: 0.2,
    });
  }

  evaluateEnglishLevelBatch(
    dto: TEvaluateLevelBatchDto,
  ): Promise<TEvaluateLevelBatchResult> {
    const prompt = buildBatchLevelEvalPrompt(dto);
    return this.ai.generateJson({
      ...prompt,
      schema: EvaluateLevelBatchResultSchema,
      temperature: 0.15,
    });
  }

  async checkWordCorrectness(
    dto: TCheckCardCorrectnessDto,
  ): Promise<TCheckCardCorrectnessResultDto> {
    const direction = dto.direction ?? 'AUTO';
    const prompt = buildCheckWordPrompt(
      dto.content,
      dto.targetLanguageCode,
      dto.nativeLanguageCode,
      direction,
    );

    this.logger.log(prompt);

    const aiResult = await this.ai.generateJson({
      ...prompt,
      schema: CheckCardCorrectnessResultSchema.omit({
        input: true,
        nativeLanguageCode: true,
        targetLanguageCode: true,
      }).partial({ direction: true }),
      temperature: 0.2,
    });

    return {
      ...aiResult,
      input: dto.content,
      nativeLanguageCode: dto.nativeLanguageCode,
      targetLanguageCode: dto.targetLanguageCode,
      direction:
        aiResult.valid === 'INVALID'
          ? null
          : direction === 'AUTO'
            ? (aiResult.direction ?? null)
            : direction,
    };
  }

  generateAffectionateName(
    dto: TGenerateAffectionateNameDto,
  ): Promise<TGenerateAffectionateNameResult> {
    const prompt = buildAffectionateNamePrompt(dto.name, dto.locale ?? 'ru');
    return this.ai.generateJson({
      ...prompt,
      schema: GenerateAffectionateNameResultSchema,
      temperature: 0.4,
    });
  }

  rephraseTranslation(
    dto: TRephraseTranslationDto,
  ): Promise<TRephraseTranslationResult> {
    const prompt = buildRephraseTranslationPrompt(dto);
    return this.ai.generateJson({
      ...prompt,
      schema: RephraseTranslationResultSchema,
      temperature: 0.35,
    });
  }

  auditLexeme(dto: TAuditLexemeDto): Promise<TAuditLexemeResult> {
    const prompt = buildAuditLexemePrompt(dto);
    return this.ai.generateJson({
      ...prompt,
      schema: AuditLexemeResultSchema,
      temperature: 0.15,
    });
  }
}
