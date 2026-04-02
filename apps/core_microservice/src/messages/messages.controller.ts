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
  Query,
} from '@nestjs/common';
import { ApiHeader, ApiParam, ApiQuery, ApiTags } from '@nestjs/swagger';
import { MessagesService } from './messages.service';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

@ApiTags('messages')
@Controller('messages')
export class MessagesController {
  constructor(private readonly messagesService: MessagesService) {}

  @Get('health')
  health() {
    return this.messagesService.health();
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
    @Body() dto: CreateMessageDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.messagesService.create(dto, this.getCtx(headers));
  }

  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiQuery({ name: 'chatId', required: true, type: String })
  @ApiQuery({ name: 'includeDeleted', required: false, type: Boolean })
  @Get()
  findAll(
    @Headers() headers: Record<string, string | undefined>,
    @Query('chatId') chatId?: string,
    @Query('includeDeleted') includeDeleted?: string
  ) {
    const profileId = headers['x-profile-id'];
    if (!profileId)
      throw new BadRequestException('Missing x-profile-id header');
    if (!chatId) throw new BadRequestException('Missing chatId query param');

    return this.messagesService.findAll(
      { profileId },
      { chatId, includeDeleted: includeDeleted === 'true' }
    );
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
    return this.messagesService.findOne(id, { profileId });
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id' })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateMessageDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.messagesService.update(id, dto, this.getCtx(headers));
  }

  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiHeader({ name: 'x-profile-id', required: true })
  @ApiParam({ name: 'id' })
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.messagesService.remove(id, this.getCtx(headers));
  }
}
