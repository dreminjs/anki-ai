import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  SubmitDailyAnswerBodySchema,
  type TSubmitDailyAnswerBodyDto,
} from 'types';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import { QuestionsService } from './questions.service.js';

@UseGuards(AccessTokenGuard)
@Controller('questions')
export class QuestionsController {
  constructor(private readonly questionsService: QuestionsService) {}

  @Get('daily')
  async daily(@Query('languageCode') languageCode?: string) {
    return this.questionsService.listDailyQuestions(languageCode);
  }

  @Get('answers')
  async answers(@CurrentUser('id') userId: string) {
    return this.questionsService.listUserAnswers(userId);
  }

  @Post('answer')
  async answer(
    @CurrentUser('id') userId: string,
    @Body({ schema: SubmitDailyAnswerBodySchema })
    body: TSubmitDailyAnswerBodyDto,
  ) {
    return this.questionsService.submitAnswer(
      userId,
      body.questionId,
      body.answer,
    );
  }
}
