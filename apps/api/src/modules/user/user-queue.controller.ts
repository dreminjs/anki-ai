import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import {
  USER_PATTERNS,
  type TGenerateAffectionateNameEvent,
} from 'contracts';
import { UserService } from './user.service.js';

@Controller()
export class UserQueueController {
  constructor(private readonly userService: UserService) {}

  @EventPattern(USER_PATTERNS.GENERATE_AFFECTIONATE_NAME)
  async handleGenerateAffectionateName(
    @Payload() payload: TGenerateAffectionateNameEvent,
  ): Promise<void> {
    await this.userService.processAffectionateName(payload);
  }
}
