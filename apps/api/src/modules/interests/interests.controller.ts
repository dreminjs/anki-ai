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
  Put,
  UseGuards,
} from '@nestjs/common';
import { InterestsService } from './interests.service.js';
import { AccessTokenGuard } from '../token/guards/accees-token.guard.js';
import { CurrentUser } from '../user/decorators/user.decorator.js';
import { ZodValidationPipe } from '../../pipes/zod-validation.pipe.js';
import {
  AttachUserInterestSchema,
  CreateInterestSchema,
  SetUserInterestsSchema,
  UpdateInterestSchema,
  type TAttachUserInterestDto,
  type TCreateInterestDto,
  type TSetUserInterestsDto,
  type TUpdateInterestDto,
} from 'types';

@Controller('interests')
export class InterestsController {
  constructor(private readonly interestsService: InterestsService) {}

  @UseGuards(AccessTokenGuard)
  @Get('me')
  async findMyInterests(@CurrentUser('id') userId: string) {
    return this.interestsService.findUserInterests(userId);
  }

  @UseGuards(AccessTokenGuard)
  @Post('me')
  async attachMyInterest(
    @CurrentUser('id') userId: string,
    @Body(new ZodValidationPipe(AttachUserInterestSchema))
    dto: TAttachUserInterestDto,
  ) {
    return this.interestsService.attachToUser(userId, dto);
  }

  @UseGuards(AccessTokenGuard)
  @Put('me')
  async setMyInterests(
    @CurrentUser('id') userId: string,
    @Body(new ZodValidationPipe(SetUserInterestsSchema))
    dto: TSetUserInterestsDto,
  ) {
    return this.interestsService.setUserInterests(userId, dto);
  }

  @UseGuards(AccessTokenGuard)
  @Delete('me/:interestId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async detachMyInterest(
    @CurrentUser('id') userId: string,
    @Param('interestId', ParseUUIDPipe) interestId: string,
  ) {
    await this.interestsService.detachFromUser(userId, interestId);
  }

  @Get()
  async findAll() {
    return this.interestsService.findAll();
  }

  @Get(':id')
  async findById(@Param('id', ParseUUIDPipe) id: string) {
    return this.interestsService.findById(id);
  }

  @Post()
  async create(
    @Body(new ZodValidationPipe(CreateInterestSchema)) dto: TCreateInterestDto,
  ) {
    return this.interestsService.create(dto);
  }

  @Patch(':id')
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(UpdateInterestSchema)) dto: TUpdateInterestDto,
  ) {
    return this.interestsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(@Param('id', ParseUUIDPipe) id: string) {
    await this.interestsService.delete(id);
  }
}
