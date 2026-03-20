import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiHeader, ApiParam, ApiTags } from '@nestjs/swagger';
import { ChatsService } from './chats.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { ChatCtx } from './decorators/chat-ctx.decorator';
import { ProfileId } from './decorators/profile-id.decorator';
import type { TChatRequestContext } from './types/chats.repository.types';

@ApiTags('chats')
@Controller('chats')
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Get('health')
  health() {
    return this.chatsService.health();
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @Post()
  create(@Body() dto: CreateChatDto, @ChatCtx() ctx: TChatRequestContext) {
    return this.chatsService.create(dto, ctx);
  }

  @ApiHeader({ name: 'x-profile-id', required: true })
  @Get()
  findAll(@ProfileId() profileId: string) {
    return this.chatsService.findAll({ profileId });
  }

  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id' })
  @Get(':id')
  findOne(@Param('id') id: string, @ProfileId() profileId: string) {
    return this.chatsService.findOne(id, { profileId });
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id' })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateChatDto,
    @ChatCtx() ctx: TChatRequestContext
  ) {
    return this.chatsService.update(id, dto, ctx);
  }

  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id' })
  @Delete(':id')
  remove(@Param('id') id: string, @ProfileId() profileId: string) {
    return this.chatsService.remove(id, { profileId });
  }
}
