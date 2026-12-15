import { forwardRef, Module } from '@nestjs/common';
import { UserService } from './user.service.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { UserController } from './user.controller.js';
import { UserQueueController } from './user-queue.controller.js';
import { TokenModule } from '../token/token.module.js';
import { S3Module } from '../infra/s3/s3.module.js';
import { userRepositoryProvider } from './user-repository.provider.js';
import { UserLanguageController } from '../user-language/user-language.controller.js';
import { UserLanguageService } from '../user-language/user-language.service.js';

@Module({
  imports: [PrismaModule, forwardRef(() => TokenModule), S3Module],
  providers: [userRepositoryProvider, UserService, UserLanguageService],
  controllers: [UserController, UserQueueController, UserLanguageController],
  exports: [UserService, UserLanguageService],
})
export class UserModule { }
