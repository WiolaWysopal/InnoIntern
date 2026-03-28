import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { AccessTokenGuard } from '../auth/guards/access-token.guard';

type CoreUser = { userId: string; profileId: string };
type RequestWithUser = Request & { user?: CoreUser };

@ApiBearerAuth('access-token')
@UseGuards(AccessTokenGuard)
@ApiTags('notifications')
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  private getCtx(req: RequestWithUser) {
    const user = req.user;

    if (!user?.userId) {
      throw new Error('Missing req.user (AccessTokenGuard required)');
    }

    return { userId: user.userId };
  }

  @ApiOperation({ summary: 'Healthcheck' })
  @Get('health')
  health() {
    return this.service.health();
  }

  @ApiOperation({ summary: 'Create notification' })
  @Post()
  create(@Body() dto: CreateNotificationDto, @Req() req: RequestWithUser) {
    return this.service.createAndEmit(dto, this.getCtx(req));
  }

  @ApiOperation({ summary: 'Get my notifications' })
  @ApiQuery({ name: 'isRead', required: false, type: Boolean })
  @Get()
  findAll(@Req() req: RequestWithUser, @Query('isRead') isRead?: string) {
    const parsed = isRead === undefined ? undefined : isRead === 'true';
    return this.service.findAll(this.getCtx(req), { isRead: parsed });
  }

  @ApiOperation({ summary: 'Get notification by id' })
  @ApiParam({ name: 'id', type: String })
  @Get(':id')
  findOne(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.service.findOne(id, this.getCtx(req));
  }

  @ApiOperation({ summary: 'Update notification' })
  @ApiParam({ name: 'id', type: String })
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() dto: UpdateNotificationDto,
    @Req() req: RequestWithUser
  ) {
    return this.service.update(id, dto, this.getCtx(req));
  }

  @ApiOperation({ summary: 'Delete notification' })
  @ApiParam({ name: 'id', type: String })
  @Delete(':id')
  remove(@Param('id') id: string, @Req() req: RequestWithUser) {
    return this.service.remove(id, this.getCtx(req));
  }
}
