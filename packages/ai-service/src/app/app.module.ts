import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { AiContentService } from './ai-content.service.js';
import { aiServiceProvider } from './ai-service.provider.js';

@Module({
  imports: [],
  controllers: [AppController],
  providers: [AppService, aiServiceProvider, AiContentService],
})
export class AppModule {}
