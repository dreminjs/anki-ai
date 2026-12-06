import { Controller, Get, Param, ParseUUIDPipe, Query } from '@nestjs/common';
import { CardPacksService } from './card-packs.service.js';
import { ZodValidationPipe } from '../../pipes/zod-validation.pipe.js';
import {
  FindManyCardPacksQueryParamsSchema,
  type TFindManyCardPacksQueryParams,
} from 'types';

@Controller('card-packs')
export class CardPacksController {
  constructor(private readonly cardPacksService: CardPacksService) { }

  @Get()
  async findMany(
    @Query({
      schema: FindManyCardPacksQueryParamsSchema
    })
    query: TFindManyCardPacksQueryParams,
  ) {
    return this.cardPacksService.findMany(query);
  }

  @Get(':id')
  async findOneById(@Param('id', ParseUUIDPipe) id: string) {
    return this.cardPacksService.findOneById(id);
  }
}
