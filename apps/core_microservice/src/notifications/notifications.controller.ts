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
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';

@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  private getCtx(headers: Record<string, string | undefined>) {
    const userId = headers['x-user-id'];
    if (!userId) throw new BadRequestException('Missing x-user-id header');
    return { userId };
  }

  @Get('health')
  health() {
    return this.service.health();
  }

  // CREATE
  @ApiHeader({ name: 'x-user-id', required: true })
  @Post()
  create(
    @Body() dto: CreateNotificationDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.service.create(dto, this.getCtx(headers));
  }

  // LIST (moje)
  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiQuery({ name: 'isRead', required: false, type: Boolean })
  @Get()
  findAll(
    @Headers() headers: Record<string, string | undefined>,
    @Query('isRead') isRead?: string
  ) {
    const parsed = isRead === undefined ? undefined : isRead === 'true';
    return this.service.findAll(this.getCtx(headers), { isRead: parsed });
  }

  // READ ONE
  @ApiHeader({ name: 'x-user-id', required: true })
  @ApiParam({ name: 'id' })
  @Get(':id')
  findOne(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.service.findOne(id, this.getCtx(headers));
  }

  // UPDATE
  @ApiHeader({ name: 'x-user-id', required: true })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateNotificationDto,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.service.update(id, dto, this.getCtx(headers));
  }

  // DELETE
  @ApiHeader({ name: 'x-user-id', required: true })
  @Delete(':id')
  remove(
    @Param('id') id: string,
    @Headers() headers: Record<string, string | undefined>
  ) {
    return this.service.remove(id, this.getCtx(headers));
  }
}
