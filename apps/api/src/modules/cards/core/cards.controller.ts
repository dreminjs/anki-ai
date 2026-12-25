import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { CardsService } from './cards.service';
import {
  AddCardsSchema,
  CheckCardCorrectnessSchema,
  type TAddCardsDto,
  type TCheckCardCorrectnessDto,
  type TCheckCardCorrectnessResultDto,
} from 'types';
import { AccessTokenGuard } from '../../token/guards/accees-token.guard';
import { CurrentUser } from '../../user/decorators/user.decorator';

@UseGuards(AccessTokenGuard)
@Controller('cards')
export class CardsController {
  constructor(private readonly cardsService: CardsService) { }

  @Post('check-word')
  async checkWordCorrectness(
    @CurrentUser('id') userId: string,
    @Body({ schema: CheckCardCorrectnessSchema }) body: TCheckCardCorrectnessDto,
  ): Promise<TCheckCardCorrectnessResultDto> {
    return await this.cardsService.checkWordCorrectness(body, userId);
  }

  @Post()
  async addCards(
    @CurrentUser('id') userId: string,
    @Body({ schema: AddCardsSchema }) body: TAddCardsDto,
  ) {
    return await this.cardsService.addCards(userId, body);
  }
}
