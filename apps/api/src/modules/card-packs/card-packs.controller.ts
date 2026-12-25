import {
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CardPacksService } from './card-packs.service.js';
import {
  FindManyCardPacksQueryParamsSchema,
  GetCardPackDetailQuerySchema,
  type TFindManyCardPacksQueryParams,
  type TGetCardPackDetailQuery,
} from 'types';
import { OptionalAccessTokenGuard } from '../token/guards/optional-access-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';

@UseGuards(OptionalAccessTokenGuard)
@Controller('card-packs')
export class CardPacksController {
  constructor(private readonly cardPacksService: CardPacksService) {}

  @Get()
  async findMany(
    @Query({
      schema: FindManyCardPacksQueryParamsSchema,
    })
    query: TFindManyCardPacksQueryParams,
    @CurrentUser('id') userId?: string,
  ) {
    return this.cardPacksService.findMany(query, userId);
  }

  @Get(':id')
  async findOneById(
    @Param('id', ParseUUIDPipe) id: string,
    @Query({
      schema: GetCardPackDetailQuerySchema,
    })
    query: TGetCardPackDetailQuery,
    @CurrentUser('id') userId?: string,
  ) {
    return this.cardPacksService.findOneById(id, query?.profileId, userId);
  }
}
