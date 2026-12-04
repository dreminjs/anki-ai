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

@UseGuards(AccessTokenGuard)
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  // @Get("me")
  // async findMe(@CurrentUser() user: TUser): Promise<TUser> {
  //   return userSchema.parse(user);
  // }

  // @Patch("me")
  // async updateMe(
  //   @Body({ schema: updateUserDtoSchema }) dto: TUpdateUserDto,
  //   @CurrentUser("id") userId: string,
  // ) {
  //   return await this.userService.updateOne({
  //     where: { id: userId },
  //     data: {
  //       ...dto,
  //     },
  //   });
  // }
}
