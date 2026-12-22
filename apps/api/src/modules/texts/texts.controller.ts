import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import type { CefrLevel } from '../../../generated/prisma/enums.js';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import { TextsService } from './texts.service.js';

interface SubmitQuizBody {
  answers: Array<{
    questionId: string;
    selectedIndex: number;
  }>;
}

interface GenerateStoryBody {
  lexemeMeaningIds: string[];
  topic?: string;
  level?: CefrLevel;
}

@UseGuards(AccessTokenGuard)
@Controller('texts')
export class TextsController {
  constructor(private readonly textsService: TextsService) {}

  @Get()
  async list(
    @CurrentUser('id') userId: string,
    @Query('level') level?: CefrLevel,
    @Query('languageCode') languageCode?: string,
  ) {
    return this.textsService.listTexts(userId, level, languageCode);
  }

  @Get('daily')
  async daily(
    @CurrentUser('id') userId: string,
    @Query('languageCode') languageCode?: string,
  ) {
    return this.textsService.getDailyText(userId, languageCode);
  }

  @Post('generate')
  async generate(
    @CurrentUser('id') userId: string,
    @Body() body: GenerateStoryBody,
  ) {
    return this.textsService.requestStoryForMeanings(userId, {
      lexemeMeaningIds: body.lexemeMeaningIds ?? [],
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
    @Body() body: SubmitQuizBody,
  ) {
    return this.textsService.submitQuiz(userId, id, body.answers ?? []);
  }
}
