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
import { AccessTokenGuard } from '../../token/guards/accees-token.guard.js';
import { CurrentUser } from '../decorators/user.decorator.js';
import { ZodValidationPipe } from '../../../pipes/zod-validation.pipe.js';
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
    @Body(new ZodValidationPipe(UpdateUserLanguageSchema))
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
