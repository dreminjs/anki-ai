import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import {
  CreateUserLanguageSchema,
  UpdateUserLanguageSchema,
  type TCreateUserLanguageDto,
  type TUpdateUserLanguageDto,
} from 'types';
import { UserLanguageService } from './user-language.service.js';

@UseGuards(AccessTokenGuard)
@Controller('user/languages')
export class UserLanguageController {
  constructor(private readonly userLanguageService: UserLanguageService) { }

  @Get('available')
  async findAvailableLanguages() {
    return this.userLanguageService.findAvailableLanguages();
  }

  @Get()
  async findMyLanguages(@CurrentUser('id') userId: string) {
    return this.userLanguageService.findAllByUserId(userId);
  }

  @Post()
  async createMyLanguage(
    @CurrentUser('id') userId: string,
    @Body({
      schema: CreateUserLanguageSchema
    })
    dto: TCreateUserLanguageDto,
  ) {
    return this.userLanguageService.create(userId, dto);
  }

  @Patch(':languageId')
  async updateMyLanguage(
    @CurrentUser('id') userId: string,
    @Param('languageId', ParseUUIDPipe) languageId: string,
    @Body({
      schema: UpdateUserLanguageSchema
    })
    dto: TUpdateUserLanguageDto,
  ) {
    return this.userLanguageService.update(userId, languageId, dto);
  }

  @Delete(':languageId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async removeMyLanguage(
    @CurrentUser('id') userId: string,
    @Param('languageId', ParseUUIDPipe) languageId: string,
  ) {
    await this.userLanguageService.remove(userId, languageId);
  }
}
