import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AiContentService } from './ai-content.service.js';
import { aiServiceProvider } from './ai-service.provider.js';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [aiServiceProvider, AiContentService],
})
export class AppModule { }
