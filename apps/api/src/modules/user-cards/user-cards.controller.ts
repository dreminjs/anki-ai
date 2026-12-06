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
import { ZodValidationPipe } from '../../pipes/zod-validation.pipe.js';
import {
  AddPackToUserCardsSchema,
  CreateUserCardSchema,
  UpdateUserCardSchema,
  type TAddPackToUserCardsDto,
  type TCreateUserCardDto,
  type TUpdateUserCardDto,
  type TUserCardStatus,
} from 'types';
import { UserCardsService } from './user-cards.service.js';

@UseGuards(AccessTokenGuard)
@Controller('user-cards')
export class UserCardsController {
  constructor(private readonly userCardsService: UserCardsService) {}

  @Get()
  async findMyCards(
    @CurrentUser('id') userId: string,
    @Query('userLanguageId') userLanguageId?: string,
    @Query('status') status?: TUserCardStatus,
  ) {
    return this.userCardsService.findManyByUser(userId, {
      userLanguageId,
      status,
    });
  }

  @Get(':id')
  async findOneById(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.userCardsService.findOneById(id, userId);
  }

  @Post()
  async createOne(
    @CurrentUser('id') userId: string,
    @Body(new ZodValidationPipe(CreateUserCardSchema)) dto: TCreateUserCardDto,
  ) {
    return this.userCardsService.createOne(userId, dto);
  }

  @Post('from-pack/:cardPackId')
  async addFromPack(
    @CurrentUser('id') userId: string,
    @Param('cardPackId', ParseUUIDPipe) cardPackId: string,
    @Body(new ZodValidationPipe(AddPackToUserCardsSchema))
    dto: TAddPackToUserCardsDto,
  ) {
    return this.userCardsService.addFromPack(
      userId,
      cardPackId,
      dto.userLanguageId,
    );
  }

  @Patch(':id')
  async updateOne(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateUserCardSchema)) dto: TUpdateUserCardDto,
  ) {
    return this.userCardsService.updateOne(id, userId, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteOne(
    @CurrentUser('id') userId: string,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    await this.userCardsService.deleteOne(id, userId);
  }
}
