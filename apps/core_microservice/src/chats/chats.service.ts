import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { ParticipantRole } from './enums/participant-role.enum';
import { ChatType } from './enums/chat-type.enum';

type Ctx = { userId: string; profileId: string };

@Injectable()
export class ChatsService {
  constructor(private readonly prisma: PrismaService) {}

  health() {
    return { ok: true, module: 'chats' };
  }

  private async ensureMember(chatId: string, profileId: string) {
    const membership = await this.prisma.chatParticipant.findUnique({
      where: {
        profileId_chatId: { profileId, chatId },
      },
      select: {
        id: true,
        role: true,
        leftAt: true,
      },
    });

    if (!membership || membership.leftAt !== null) {
      throw new ForbiddenException('Not a chat participant');
    }

    return membership;
  }

  private async ensureAdmin(chatId: string, profileId: string) {
    const chatMember = await this.ensureMember(chatId, profileId);
    if (chatMember.role !== ParticipantRole.ADMIN)
      throw new ForbiddenException('Admin role required');
    return chatMember;
  }

  async create(dto: CreateChatDto, ctx: Ctx) {
    const now = new Date();
    const type = dto.type ?? ChatType.PRIVATE;

    const participantIds = new Set<string>(dto.participantProfileIds ?? []);
    participantIds.add(ctx.profileId);

    return this.prisma.chat.create({
      data: {
        id: randomUUID(),
        name: dto.name,
        description: dto.description ?? null,
        type,
        createdAt: now,
        updatedAt: now,
        createdById: ctx.userId,
        updatedById: null,
        participants: {
          create: Array.from(participantIds).map((pid) => ({
            id: randomUUID(),
            profileId: pid,
            role:
              pid === ctx.profileId
                ? ParticipantRole.ADMIN
                : ParticipantRole.MEMBER,
            joinedAt: now,
            leftAt: null,
            createdAt: now,
            updatedAt: now,
            createdById: ctx.userId,
            updatedById: null,
          })),
        },
      },
      include: {
        participants: true,
        _count: { select: { messages: true, participants: true } },
      },
    });
  }

  async findAll(ctx: Pick<Ctx, 'profileId'>) {
    return this.prisma.chat.findMany({
      where: {
        participants: {
          some: { profileId: ctx.profileId, leftAt: null },
        },
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        participants: true,
        _count: { select: { messages: true, participants: true } },
      },
    });
  }

  async findOne(id: string, ctx: Pick<Ctx, 'profileId'>) {
    await this.ensureMember(id, ctx.profileId);

    const chat = await this.prisma.chat.findUnique({
      where: { id },
      include: {
        participants: true,
        _count: { select: { messages: true, participants: true } },
      },
    });
    if (!chat) throw new NotFoundException('Chat not found');
    return chat;
  }

  async update(id: string, dto: UpdateChatDto, ctx: Ctx) {
    await this.ensureAdmin(id, ctx.profileId);

    const exists = await this.prisma.chat.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) throw new NotFoundException('Chat not found');

    return this.prisma.chat.update({
      where: { id },
      data: {
        ...(dto.name !== undefined ? { name: dto.name } : {}),
        ...(dto.description !== undefined
          ? { description: dto.description }
          : {}),
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        updatedAt: new Date(),
        updatedById: ctx.userId,
      },
      include: {
        participants: true,
        _count: { select: { messages: true, participants: true } },
      },
    });
  }

  async remove(id: string, ctx: Pick<Ctx, 'profileId'>) {
    // Basic CRUD: admin może usunąć chat (kasuje też messages/participants przez cascade)
    await this.ensureAdmin(id, ctx.profileId);

    const exists = await this.prisma.chat.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) throw new NotFoundException('Chat not found');

    return this.prisma.chat.delete({ where: { id } });
  }

  // Dodatkowe endpointy (opcjonalne): join/leave/add participant
  async leave(chatId: string, ctx: Ctx) {
    const membership = await this.prisma.chatParticipant.findUnique({
      where: { profileId_chatId: { profileId: ctx.profileId, chatId } },
      select: { id: true, leftAt: true },
    });
    if (!membership || membership.leftAt)
      throw new BadRequestException('Not an active participant');

    return this.prisma.chatParticipant.update({
      where: { profileId_chatId: { profileId: ctx.profileId, chatId } },
      data: {
        leftAt: new Date(),
        updatedAt: new Date(),
        updatedById: ctx.userId,
      },
    });
  }
}
