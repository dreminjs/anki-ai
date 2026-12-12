import { Controller } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { LEXEME_PATTERNS, type TEnrichCustomWordEvent } from 'contracts';
import { LexemeService } from './lexeme.service';

@Controller()
export class LexemeController {
  constructor(private readonly lexemeService: LexemeService) {}

  @EventPattern(LEXEME_PATTERNS.ENRICH_CUSTOM_WORD)
  async handleEnrichCustomWord(
    @Payload() payload: TEnrichCustomWordEvent,
  ): Promise<void> {
    await this.lexemeService.enrichCustomWord(payload);
  }
}
