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
import {
  FileInterceptor,
  type UploadedMultipartFile,
} from '@nestjs/platform-fastify/multipart';
import { UserService } from './user.service.js';
import { ZodValidationPipe } from '../../pipes/zod-validation.pipe.js';
import { SetupUserSchema, type TSetupUserDto, type TUser } from 'types';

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

  // @Get("me")
  // async findMe(@CurrentUser() user: TUser): Promise<TUser> {
  //   return userSchema.parse(user);
  // }
}
