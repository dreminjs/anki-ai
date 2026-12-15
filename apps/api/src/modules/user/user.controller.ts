import {
  Body,
  Controller,
  FileTypeValidator,
  Get,
  Logger,
  MaxFileSizeValidator,
  ParseFilePipe,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CurrentUser } from './decorators/user.decorator.js';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { UserService } from './user.service.js';
import { SetupUserSchema, UserSchema, type TSetupUserDto, type TUser } from 'types';
import {
  GenerateAffectionateNameSchema,
  type TGenerateAffectionateNameDto,
  type TGenerateAffectionateNameResult,
} from 'contracts';

@UseGuards(AccessTokenGuard)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) { }

  @Post('setup')
  async setupProfile(
    @CurrentUser('id') userId: string,
    @Body({
      schema: SetupUserSchema
    }) dto: TSetupUserDto,
  ): Promise<TUser> {
    return this.userService.setupProfile(userId, dto);
  }

  @Get("me")
  async findMe(@CurrentUser() user: TUser): Promise<TUser> {
    return UserSchema.parse(user);
  }

  @Post('affectionate-name')
  async generateAffectionateName(
    @Body({
      schema: GenerateAffectionateNameSchema,
    })
    dto: TGenerateAffectionateNameDto,
  ): Promise<TGenerateAffectionateNameResult> {
    return this.userService.generateAffectionateName(dto);
  }
}
