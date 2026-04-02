import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { TCtx } from './types/context.type';
import { mapUpdateNotificationDtoToData } from './mappers/update-notification.mapper';
import { Prisma } from '@prisma/client';
import { NotificationsRepository } from './repository/notifications.repository';
import { ChatGateway } from '../chats/chat.gateway';

@Injectable()
export class NotificationsService {
  constructor(
    private readonly notificationsRepository: NotificationsRepository,
    private readonly chatGateway: ChatGateway
  ) {}

  health() {
    return { ok: true, module: 'notifications' };
  }

  async create(dto: CreateNotificationDto, ctx: TCtx) {
    const now = new Date();
    const isRead = dto.isRead ?? false;

    return this.notificationsRepository.create({
      id: randomUUID(),
      type: dto.type,
      title: dto.title,
      message: dto.message,
      ...(dto.data !== undefined
        ? { data: dto.data as Prisma.InputJsonValue }
        : {}),
      isRead,
      readAt: isRead ? now : null,
      createdAt: now,
      updatedAt: now,
      createdById: ctx.userId,
      updatedById: null,
    });
  }

  async findAll(ctx: TCtx, query?: { isRead?: boolean }) {
    return this.notificationsRepository.findManyByOwner(ctx.userId, query);
  }

  async findOne(id: string, ctx: TCtx) {
    const notification = await this.notificationsRepository.findById(id);

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    if (notification.createdById !== ctx.userId) {
      throw new ForbiddenException('Access denied');
    }

    return notification;
  }

  async update(id: string, dto: UpdateNotificationDto, ctx: TCtx) {
    const existing = await this.notificationsRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Notification not found');
    }

    if (existing.createdById !== ctx.userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.notificationsRepository.update(
      id,
      mapUpdateNotificationDtoToData({
        dto,
        userId: ctx.userId,
      })
    );
  }

  async remove(id: string, ctx: TCtx) {
    const existing = await this.notificationsRepository.findById(id);

    if (!existing) {
      throw new NotFoundException('Notification not found');
    }

    if (existing.createdById !== ctx.userId) {
      throw new ForbiddenException('Access denied');
    }

    return this.notificationsRepository.delete(id);
  }

  async createAndEmit(dto: CreateNotificationDto, ctx: TCtx) {
    const notification = await this.create(dto, ctx);

    this.chatGateway.emitNotificationToUser(ctx.userId, notification);

    return notification;
  }
}
