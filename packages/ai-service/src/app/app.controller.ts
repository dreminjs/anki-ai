import { Body, Controller, Get } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { AiContentService } from './ai-content.service.js';
import {
  AI_PATTERNS,
  AuditLexemeSchema,
  EvaluateLevelBatchSchema,
  EvaluateLevelSchema,
  GenerateAffectionateNameSchema,
  GenerateStorySchema,
  RephraseTranslationSchema,
  type TAuditLexemeDto,
  type TEvaluateLevelBatchDto,
  type TEvaluateLevelDto,
  type TGenerateAffectionateNameDto,
  type TGenerateStoryDto,
  type TRephraseTranslationDto,
} from 'contracts';
import { CheckCardCorrectnessSchema, type TCheckCardCorrectnessDto } from 'types';

@Controller()
export class AppController {
  constructor(private readonly aiContentService: AiContentService) { }

  @MessagePattern('story.generate')
  async generateStory(
    @Body({ schema: GenerateStorySchema }) dto: TGenerateStoryDto,
  ) {
    return await this.aiContentService.generateStory(dto)
  }

  @MessagePattern(AI_PATTERNS.CHECK_WORD_CORRECTNESS)
  async checkWorkCorrectness(
    @Body({
      schema: CheckCardCorrectnessSchema
    }) dto: TCheckCardCorrectnessDto
  ) {
    return await this.aiContentService.checkWordCorrectness(dto)
  }

  @MessagePattern(AI_PATTERNS.GENERATE_AFFECTIONATE_NAME)
  async generateAffectionateName(
    @Body({ schema: GenerateAffectionateNameSchema })
    dto: TGenerateAffectionateNameDto,
  ) {
    return await this.aiContentService.generateAffectionateName(dto);
  }

  @MessagePattern(AI_PATTERNS.EVALUATE_LEVEL)
  async evaluateLevel(
    @Body({ schema: EvaluateLevelSchema })
    dto: TEvaluateLevelDto,
  ) {
    return await this.aiContentService.evaluateEnglishLevel(
      dto.userText,
      dto.nativeLanguage,
      {
        question: dto.question,
        targetWords: dto.targetWords,
        currentLevel: dto.currentLevel,
      },
    );
  }

  @MessagePattern(AI_PATTERNS.EVALUATE_LEVEL_BATCH)
  async evaluateLevelBatch(
    @Body({ schema: EvaluateLevelBatchSchema })
    dto: TEvaluateLevelBatchDto,
  ) {
    return await this.aiContentService.evaluateEnglishLevelBatch(dto);
  }

  @MessagePattern(AI_PATTERNS.REPHRASE_TRANSLATION)
  async rephraseTranslation(
    @Body({ schema: RephraseTranslationSchema })
    dto: TRephraseTranslationDto,
  ) {
    return await this.aiContentService.rephraseTranslation(dto);
  }

  @MessagePattern(AI_PATTERNS.AUDIT_LEXEME)
  async auditLexeme(
    @Body({ schema: AuditLexemeSchema })
    dto: TAuditLexemeDto,
  ) {
    return await this.aiContentService.auditLexeme(dto);
  }
}
