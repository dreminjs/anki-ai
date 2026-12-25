import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import {
  ListDailyQuestionsQuerySchema,
  ListUserAnswersQuerySchema,
  SubmitDailyAnswerBodySchema,
  type TListDailyQuestionsQueryDto,
  type TListUserAnswersQueryDto,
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
  async daily(
    @Query({ schema: ListDailyQuestionsQuerySchema })
    query: TListDailyQuestionsQueryDto,
  ) {
    return this.questionsService.listDailyQuestions(query);
  }

  @Get('answers')
  async answers(
    @CurrentUser('id') userId: string,
    @Query({ schema: ListUserAnswersQuerySchema })
    query: TListUserAnswersQueryDto,
  ) {
    return this.questionsService.listUserAnswers(userId, query);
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
