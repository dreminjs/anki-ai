import { Inject, Provider } from '@nestjs/common';
import { GroqService } from './groq.service.js';

export const AI_SERVICE = 'AI_SERVICE';

export const InjectAiService = () => Inject(AI_SERVICE);

export const aiServiceProvider: Provider = {
  provide: AI_SERVICE,
  useClass: GroqService,
};
