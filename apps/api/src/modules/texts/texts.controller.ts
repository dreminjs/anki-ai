import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  EvaluateStoryOpenAnswerBodySchema,
  FavoriteTextBodySchema,
  GenerateTextBodySchema,
  ListTextsQuerySchema,
  ReactionTextBodySchema,
  SubmitTextQuizBodySchema,
  type TEvaluateStoryOpenAnswerBodyDto,
  type TFavoriteTextBodyDto,
  type TGenerateTextBodyDto,
  type TListTextsQueryDto,
  type TReactionTextBodyDto,
  type TSubmitTextQuizBodyDto,
} from 'types';
import type { CefrLevel } from '../../../generated/prisma/enums.js';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import { TextsService } from './texts.service.js';

@UseGuards(AccessTokenGuard)
@Controller('texts')
export class TextsController {
  constructor(private readonly textsService: TextsService) { }

  @Get()
  async list(
    @CurrentUser('id') userId: string,
    @Query({ schema: ListTextsQuerySchema }) query: TListTextsQueryDto,
  ) {
    return this.textsService.listTexts(userId, query);
  }

  @Get('daily')
  async daily(
    @CurrentUser('id') userId: string,
    @Query('languageCode') languageCode?: string,
  ) {
    return this.textsService.getDailyText(userId, languageCode);
  }

  @Get('history')
  async history(
    @CurrentUser('id',) userId: string,
    @Query('languageCode') languageCode?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : undefined;
    return this.textsService.getViewHistory(userId, {
      languageCode,
      limit: Number.isFinite(parsedLimit) ? parsedLimit : undefined,
    });
  }

  @Post('generate')
  async generate(
    @CurrentUser('id') userId: string,
    @Body({ schema: GenerateTextBodySchema }) body: TGenerateTextBodyDto,
  ) {
    return this.textsService.requestStoryForMeanings(userId, {
      lexemeMeaningIds: body.lexemeMeaningIds,
      topic: body.topic,
      level: body.level,
    });
  }

  @Get('jobs/:jobId')
  async jobStatus(
    @CurrentUser('id') userId: string,
    @Param('jobId') jobId: string,
  ) {
    return this.textsService.getGenerationJob(userId, jobId);
  }

  @Get(':id')
  async detail(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
  ) {
    return this.textsService.getTextByIdOrSlug(userId, id);
  }

  @Post(':id/quiz-submit')
  async submitQuiz(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body({ schema: SubmitTextQuizBodySchema }) body: TSubmitTextQuizBodyDto,
  ) {
    return this.textsService.submitQuiz(userId, id, body.answers);
  }

  @Post(':id/open-answer')
  async evaluateOpenAnswer(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body({ schema: EvaluateStoryOpenAnswerBodySchema })
    body: TEvaluateStoryOpenAnswerBodyDto,
  ) {
    return this.textsService.evaluateOpenAnswer(userId, id, body.answer);
  }

  @Post(':id/favorite')
  async toggleFavorite(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body({ schema: FavoriteTextBodySchema }) body: TFavoriteTextBodyDto,
  ) {
    return this.textsService.toggleFavorite(userId, id, body.isFavorite);
  }

  @Post(':id/reaction')
  async setReaction(
    @CurrentUser('id') userId: string,
    @Param('id') id: string,
    @Body({ schema: ReactionTextBodySchema }) body: TReactionTextBodyDto,
  ) {
    return this.textsService.setReaction(userId, id, body.reaction);
  }
}
