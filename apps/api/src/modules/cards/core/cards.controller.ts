import { Body, Controller, Post } from '@nestjs/common';
import { CardsService } from './cards.service';
import { CheckCardCorrectnessSchema,TCheckCardCorrectnessResultDto,type TCheckCardCorrectnessDto } from 'types';

@Controller('cards')
export class CardsController {

  constructor(
    private readonly cardsService: CardsService
  ){}

  @Post("check-word")
  async checkWorkCorrectness(@Body({
    schema: CheckCardCorrectnessSchema
  }) body: TCheckCardCorrectnessDto ): Promise<TCheckCardCorrectnessResultDto> {
    return await this.cardsService.checkWordCorrectness(body)
  }

}
