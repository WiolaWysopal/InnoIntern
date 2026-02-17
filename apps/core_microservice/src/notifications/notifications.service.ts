import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';

type Ctx = { userId: string };

@Injectable()
export class NotificationsService {
  constructor(private readonly prisma: PrismaService) {}

  health() {
    return { ok: true, module: 'notifications' };
  }

  // CREATE
  async create(dto: CreateNotificationDto, ctx: Ctx) {
    const now = new Date();
    const isRead = dto.isRead ?? false;

    return this.prisma.notification.create({
      data: {
        id: randomUUID(),
        type: dto.type,
        title: dto.title,
        message: dto.message,
        data: dto.data as any,
        isRead,
        readAt: isRead ? now : null,
        createdAt: now,
        updatedAt: now,

        // OWNER = createdById
        createdById: ctx.userId,
        updatedById: null,
      },
    });
  }

  // READ LIST — tylko moje
  async findAll(ctx: Ctx, query?: { isRead?: boolean }) {
    return this.prisma.notification.findMany({
      where: {
        createdById: ctx.userId,
        ...(query?.isRead !== undefined ? { isRead: query.isRead } : {}),
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // READ ONE — tylko moje
  async findOne(id: string, ctx: Ctx) {
    const n = await this.prisma.notification.findUnique({ where: { id } });
    if (!n) throw new NotFoundException('Notification not found');
    if (n.createdById !== ctx.userId) throw new ForbiddenException('Access denied');
    return n;
  }

  // UPDATE — tylko moje
  async update(id: string, dto: UpdateNotificationDto, ctx: Ctx) {
    const existing = await this.prisma.notification.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Notification not found');
    if (existing.createdById !== ctx.userId) throw new ForbiddenException('Access denied');

    let readAtUpdate: Date | null | undefined = undefined;
    if (dto.isRead !== undefined) {
      readAtUpdate = dto.isRead ? new Date() : null;
    }

    return this.prisma.notification.update({
      where: { id },
      data: {
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.message !== undefined ? { message: dto.message } : {}),
        ...(dto.data !== undefined ? { data: dto.data as any } : {}),
        ...(dto.isRead !== undefined ? { isRead: dto.isRead } : {}),
        ...(readAtUpdate !== undefined ? { readAt: readAtUpdate } : {}),
        updatedAt: new Date(),
        updatedById: ctx.userId,
      },
    });
  }

  // DELETE — tylko moje
  async remove(id: string, ctx: Ctx) {
    const existing = await this.prisma.notification.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Notification not found');
    if (existing.createdById !== ctx.userId) throw new ForbiddenException('Access denied');

    return this.prisma.notification.delete({ where: { id } });
  }
}
