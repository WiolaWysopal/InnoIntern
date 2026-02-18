import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import { CreateMessageDto } from './dto/create-message.dto';
import { UpdateMessageDto } from './dto/update-message.dto';

type Ctx = { userId: string; profileId: string };

@Injectable()
export class MessagesService {
  constructor(private readonly prisma: PrismaService) {}

  health() {
    return { ok: true, module: 'messages' };
  }

  private async ensureMember(chatId: string, profileId: string) {
    const m = await this.prisma.chatParticipant.findUnique({
      where: { profileId_chatId: { profileId, chatId } },
      select: { id: true, leftAt: true },
    });
    if (!m || m.leftAt) throw new ForbiddenException('Not a chat participant');
  }

  async create(dto: CreateMessageDto, ctx: Ctx) {
    const now = new Date();

    // chat musi istnieć + membership
    const chat = await this.prisma.chat.findUnique({
      where: { id: dto.chatId },
      select: { id: true },
    });
    if (!chat) throw new NotFoundException('Chat not found');
    await this.ensureMember(dto.chatId, ctx.profileId);

    // replyTo (opcjonalnie) musi być w tym samym chacie
    if (dto.replyToMessageId) {
      const replyTo = await this.prisma.message.findUnique({
        where: { id: dto.replyToMessageId },
        select: { id: true, chatId: true, deleted: true },
      });
      if (!replyTo) throw new NotFoundException('Reply-to message not found');
      if (replyTo.chatId !== dto.chatId)
        throw new BadRequestException(
          'Reply-to message must be in the same chat'
        );
    }

    const msg = await this.prisma.message.create({
      data: {
        id: randomUUID(),
        chatId: dto.chatId,
        profileId: ctx.profileId,
        content: dto.content,
        replyToMessageId: dto.replyToMessageId ?? null,
        isEdited: false,
        deleted: false,
        createdAt: now,
        updatedAt: now,
        createdById: ctx.userId,
        updatedById: null,
      },
      include: {
        assets: true,
        replies: false,
      },
    });

    // bump chat updatedAt
    await this.prisma.chat.update({
      where: { id: dto.chatId },
      data: { updatedAt: now },
    });

    return msg;
  }

  async findAll(
    ctx: Pick<Ctx, 'profileId'>,
    query: { chatId: string; includeDeleted?: boolean }
  ) {
    await this.ensureMember(query.chatId, ctx.profileId);

    return this.prisma.message.findMany({
      where: {
        chatId: query.chatId,
        ...(query.includeDeleted ? {} : { deleted: false }),
      },
      orderBy: { createdAt: 'asc' },
      include: { assets: true },
    });
  }

  async findOne(id: string, ctx: Pick<Ctx, 'profileId'>) {
    const msg = await this.prisma.message.findUnique({
      where: { id },
      include: { assets: true },
    });
    if (!msg) throw new NotFoundException('Message not found');

    await this.ensureMember(msg.chatId, ctx.profileId);
    if (msg.deleted) throw new NotFoundException('Message not found');

    return msg;
  }

  async update(id: string, dto: UpdateMessageDto, ctx: Ctx) {
    const existing = await this.prisma.message.findUnique({
      where: { id },
      select: { id: true, chatId: true, profileId: true, deleted: true },
    });
    if (!existing) throw new NotFoundException('Message not found');
    await this.ensureMember(existing.chatId, ctx.profileId);

    if (existing.deleted)
      throw new BadRequestException('Cannot edit deleted message');
    if (existing.profileId !== ctx.profileId)
      throw new ForbiddenException('Access denied');

    return this.prisma.message.update({
      where: { id },
      data: {
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        isEdited: true,
        updatedAt: new Date(),
        updatedById: ctx.userId,
      },
      include: { assets: true },
    });
  }

  async remove(id: string, ctx: Ctx) {
    const existing = await this.prisma.message.findUnique({
      where: { id },
      select: { id: true, chatId: true, profileId: true, deleted: true },
    });
    if (!existing) throw new NotFoundException('Message not found');
    await this.ensureMember(existing.chatId, ctx.profileId);

    if (existing.profileId !== ctx.profileId)
      throw new ForbiddenException('Access denied');
    if (existing.deleted) return { ok: true };

    // soft delete
    return this.prisma.message.update({
      where: { id },
      data: {
        deleted: true,
        content: '',
        updatedAt: new Date(),
        updatedById: ctx.userId,
      },
    });
  }
}
