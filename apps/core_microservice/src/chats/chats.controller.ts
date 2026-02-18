import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Headers,
  Param,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiHeader, ApiParam, ApiTags } from '@nestjs/swagger';
import { ChatsService } from './chats.service';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';

@ApiTags('chats')
@Controller('chats')
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Get('health')
  health() {
    return this.chatsService.health();
  }

  private getCtx(headers: Record<string, string | undefined>) {
    const userId = headers['x-user-id'];
    const profileId = headers['x-profile-id'];
    if (!userId || !profileId)
      throw new BadRequestException('Missing x-user-id or x-profile-id header');
    return { userId, profileId };
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @Post()
  create(
    @Body() dto: CreateChatDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.chatsService.create(dto, this.getCtx(headers));
  }

  @ApiHeader({ name: 'x-profile-id', required: true })
  @Get()
  findAll(@Headers() headers: Record<string, string | undefined>) {
    const profileId = headers['x-profile-id'];
    if (!profileId)
      throw new BadRequestException('Missing x-profile-id header');
    return this.chatsService.findAll({ profileId });
  }

  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id' })
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | undefined>
  ) {
    const profileId = headers['x-profile-id'];
    if (!profileId)
      throw new BadRequestException('Missing x-profile-id header');
    return this.chatsService.findOne(id, { profileId });
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id' })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateChatDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.chatsService.update(id, dto, this.getCtx(headers));
  }

  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id' })
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | undefined>
  ) {
    const profileId = headers['x-profile-id'];
    if (!profileId)
      throw new BadRequestException('Missing x-profile-id header');
    return this.chatsService.remove(id, { profileId });
  }
}
