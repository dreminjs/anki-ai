import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  BatchCreateUserCardReviewsSchema,
  CreateUserCardReviewSchema,
  type TBatchCreateUserCardReviewsSchema,
  type TCreateUserCardReviewSchema,
} from 'types';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import { ReviewService } from './review.service.js';
import { SessionService } from './session.service.js';

@UseGuards(AccessTokenGuard)
@Controller('srs')
export class SrsController {
  constructor(
    private readonly sessionService: SessionService,
    private readonly reviewService: ReviewService,
  ) {}

  @Get('session')
  async getSession(
    @CurrentUser('id') userId: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : undefined;
    return this.sessionService.buildSession(
      userId,
      Number.isFinite(parsedLimit) ? parsedLimit : undefined,
    );
  }

  @Post('reviews')
  async submitReview(
    @CurrentUser('id') userId: string,
    @Body({ schema: CreateUserCardReviewSchema })
    body: TCreateUserCardReviewSchema,
  ) {
    return this.reviewService.submitSwipe({
      userId,
      userCardId: body.userCardId,
      swipeDir: body.swipeDir,
      answerMs: body.answerMs,
      clientEventId: body.clientEventId,
    });
  }

  @Post('reviews/batch')
  async submitReviewsBatch(
    @CurrentUser('id') userId: string,
    @Body({ schema: BatchCreateUserCardReviewsSchema })
    body: TBatchCreateUserCardReviewsSchema,
  ) {
    return this.reviewService.submitBatch(userId, body.reviews);
  }

  @Post('cards/:id/known')
  async markCardKnown(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.reviewService.markAsKnown(userId, id);
  }
}
