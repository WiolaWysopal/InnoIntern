import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateChatDto } from './dto/create-chat.dto';
import { UpdateChatDto } from './dto/update-chat.dto';
import { ParticipantRole } from './enums/participant-role.enum';
import { ChatType } from './enums/chat-type.enum';
import { TCtx } from './types/context.type';
import { ChatsRepository } from './repository/chats.repository';

@Injectable()
export class ChatsService {
  constructor(private readonly chatsRepository: ChatsRepository) {}

  health() {
    return { ok: true, module: 'chats' };
  }

  private async ensureMember(chatId: string, profileId: string) {
    const membership = await this.chatsRepository.findMembership(
      chatId,
      profileId
    );

    if (!membership || membership.leftAt) {
      throw new ForbiddenException('Not a chat participant');
    }

    return membership;
  }

  private async ensureAdmin(chatId: string, profileId: string) {
    const chatMember = await this.ensureMember(chatId, profileId);

    if (chatMember.role !== ParticipantRole.ADMIN) {
      throw new ForbiddenException('Admin role required');
    }

    return chatMember;
  }

  async create(dto: CreateChatDto, ctx: TCtx) {
    const now = new Date();
    const type = dto.type ?? ChatType.PRIVATE;

    const participantIds = new Set<string>(dto.participantProfileIds ?? []);
    participantIds.add(ctx.profileId);

    return this.chatsRepository.create({
      id: randomUUID(),
      name: dto.name,
      description: dto.description ?? null,
      type,
      createdAt: now,
      updatedAt: now,
      createdById: ctx.userId,
      updatedById: null,
      participants: Array.from(participantIds).map((profileId) => ({
        id: randomUUID(),
        profileId,
        role:
          profileId === ctx.profileId
            ? ParticipantRole.ADMIN
            : ParticipantRole.MEMBER,
        joinedAt: now,
        leftAt: null,
        createdAt: now,
        updatedAt: now,
        createdById: ctx.userId,
        updatedById: null,
      })),
    });
  }

  async findAll(ctx: Pick<TCtx, 'profileId'>) {
    return this.chatsRepository.findManyByParticipant(ctx.profileId);
  }

  async findOne(id: string, ctx: Pick<TCtx, 'profileId'>) {
    await this.ensureMember(id, ctx.profileId);

    const chat = await this.chatsRepository.findById(id);

    if (!chat) {
      throw new NotFoundException('Chat not found');
    }

    return chat;
  }

  async update(id: string, dto: UpdateChatDto, ctx: TCtx) {
    await this.ensureAdmin(id, ctx.profileId);

    const exists = await this.chatsRepository.findBasicById(id);

    if (!exists) {
      throw new NotFoundException('Chat not found');
    }

    return this.chatsRepository.update(id, {
      ...(dto.name !== undefined ? { name: dto.name } : {}),
      ...(dto.description !== undefined
        ? { description: dto.description }
        : {}),
      ...(dto.type !== undefined ? { type: dto.type } : {}),
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });
  }

  async remove(id: string, ctx: Pick<TCtx, 'profileId'>) {
    await this.ensureAdmin(id, ctx.profileId);

    const exists = await this.chatsRepository.findBasicById(id);

    if (!exists) {
      throw new NotFoundException('Chat not found');
    }

    return this.chatsRepository.delete(id);
  }

  async leave(chatId: string, ctx: TCtx) {
    const membership = await this.chatsRepository.findMembership(
      chatId,
      ctx.profileId
    );

    if (!membership || membership.leftAt) {
      throw new BadRequestException('Not an active participant');
    }

    return this.chatsRepository.updateMembershipLeftAt(
      chatId,
      ctx.profileId,
      ctx.userId
    );
  }
}
