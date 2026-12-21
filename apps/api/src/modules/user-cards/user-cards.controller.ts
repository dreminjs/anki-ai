import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import {
  AddUserCardsFromPackSchema,
  CreateUserCardReviewSchema,
  CreateUserCardSchema,
  type TAddUserCardsFromPackDto,
  type TCreateUserCardDto,
  type TCreateUserCardReviewSchema,
  type TUserCardStatus,
} from 'types';
import { UserCardsService } from './user-cards.service.js';

@UseGuards(AccessTokenGuard)
@Controller('user-cards')
export class UserCardsController {
  constructor(private readonly userCardsService: UserCardsService) { }

  @Get()
  async findMyCards(
    @CurrentUser('id') userId: string,
    @Query('userLanguageId') userLanguageId?: string,
    @Query('status') status?: TUserCardStatus,
    @Query('search') search?: string,
    @Query('cursor') cursor?: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : undefined;
    return this.userCardsService.findManyByUser(userId, {
      userLanguageId,
      status,
      search,
      cursor,
      limit: Number.isFinite(parsedLimit) ? parsedLimit : undefined,
    });
  }

  @Get('study-queue')
  async findStudyQueue(
    @CurrentUser('id') userId: string,
    @Query('limit') limit?: string,
  ) {
    const parsedLimit = limit ? Number.parseInt(limit, 10) : undefined;
    return this.userCardsService.findStudyQueue(
      userId,
      Number.isFinite(parsedLimit) ? parsedLimit : undefined,
    );
  }

  @Post('review')
  async submitReview(
    @CurrentUser('id') userId: string,
    @Body({ schema: CreateUserCardReviewSchema }) body: TCreateUserCardReviewSchema,
  ) {
    return this.userCardsService.submitSwipeReview(userId, body);
  }

  @Get(':id')
  async findOneById(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.userCardsService.findOneById(id, userId);
  }

  // @Post()
  // async createOne(
  //   @CurrentUser('id') userId: string,
  //   @Body({
  //     schema: CreateUserCardSchema
  //   }) dto: TCreateUserCardDto,
  // ) {
  //   return this.userCardsService.createOne(userId, dto);
  // }

  @Post('from-pack')
  async addFromPack(
    @CurrentUser('id') userId: string,
    @Body({ schema: AddUserCardsFromPackSchema }) body: TAddUserCardsFromPackDto
  ) {
    return this.userCardsService.addFromPack(body, userId);
  }

  // @Patch(':id')
  // async updateOne(
  //   @CurrentUser('id') userId: string,
  //   @Param('id', ParseUUIDPipe) id: string,
  //   @Body({
  //     schema: UpdateUserCardSchema
  //   }) dto: TUpdateUserCardDto,
  // ) {
  //   return this.userCardsService.updateOne(id, userId, dto);
  // }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteOne(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.userCardsService.deleteOne(id, userId);
  }
}
