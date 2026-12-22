import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import { ProgressService } from './progress.service.js';

@UseGuards(AccessTokenGuard)
@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  @Get('overview')
  async getOverview(
    @CurrentUser('id') userId: string,
    @Query('userLanguageId') userLanguageId?: string,
  ) {
    return this.progressService.getOverview(userId, userLanguageId);
  }
}
