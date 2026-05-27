import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { TCtx } from './types/comments.types';
import { PostAccessHelper } from '../posts/helpers/post-access.helper';
import { UsersRepository } from '../users/repository/users.repository';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly postAccess: PostAccessHelper,
    private readonly usersRepository: UsersRepository,
    private readonly notificationsService: NotificationsService
  ) {}

  health() {
    return { ok: true, module: 'comments' };
  }

  async create(dto: CreateCommentDto, ctx: TCtx) {
    const now = new Date();

    // post musi istnieć
    const post = await this.postAccess.ensureCanAccessPost(
      dto.postId,
      ctx.profileId
    );
    if (post.isArchived)
      throw new BadRequestException('Cannot comment archived post');

    // parent comment (odpowiedź do komentzarza jeśli jest) musi istnieć i być z tego samego posta
    if (dto.parentCommentId) {
      const parent = await this.prisma.comment.findUnique({
        where: { id: dto.parentCommentId },
        select: { id: true, postId: true },
      });
      if (!parent) throw new NotFoundException('Parent comment not found');
      if (parent.postId !== dto.postId) {
        throw new BadRequestException(
          'Parent comment must belong to the same post'
        );
      }
    }

    const createdComment = await this.prisma.comment.create({
      data: {
        id: randomUUID(),
        postId: dto.postId,
        profileId: ctx.profileId,
        parentCommentId: dto.parentCommentId ?? null,
        content: dto.content,
        createdAt: now,
        updatedAt: now,
        createdById: ctx.userId,
        updatedById: null,
      },
      include: {
        profile: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        _count: { select: { likes: true, replies: true } },
      },
    });

    await this.notifyMentionedUsers({
      content: dto.content,
      authorUserId: ctx.userId,
      authorProfileId: ctx.profileId,
      commentId: createdComment.id,
      postId: dto.postId,
    });

    return createdComment;
  }

  async findAll(
    ctx: Pick<TCtx, 'profileId'>,
    query?: { postId?: string; parentCommentId?: string | null }
  ) {
    if (query?.postId) {
      await this.postAccess.ensureCanAccessPost(query.postId, ctx.profileId);
    }
    // Basic list: zwykle listujemy komentarze dla posta.
    // Jeśli postId nie zostaie podany, zwróci komentarze własnego profilu (sensowny fallback).
    const where = query?.postId
      ? {
          postId: query.postId,
          ...(query.parentCommentId !== undefined
            ? { parentCommentId: query.parentCommentId }
            : {}),
        }
      : { profileId: ctx.profileId };

    return this.prisma.comment.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: {
        profile: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        _count: { select: { likes: true, replies: true } },
      },
    });
  }

  async findOne(id: string, ctx?: Pick<TCtx, 'profileId'>) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      include: {
        _count: { select: { likes: true, replies: true } },
      },
    });

    if (!comment) throw new NotFoundException('Comment not found');

    if (ctx?.profileId) {
      await this.postAccess.ensureCanAccessPost(comment.postId, ctx.profileId);
    }

    return comment;
  }

  async update(id: string, dto: UpdateCommentDto, ctx: TCtx) {
    const existing = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, profileId: true, postId: true },
    });

    if (!existing) throw new NotFoundException('Comment not found');

    const post = await this.prisma.post.findUnique({
      where: { id: existing.postId },
      select: { profileId: true },
    });

    if (!post) throw new NotFoundException('Post not found');

    const isCommentAuthor = existing.profileId === ctx.profileId;

    if (!isCommentAuthor) {
      throw new ForbiddenException('Access denied');
    }

    const updatedComment = await this.prisma.comment.update({
      where: { id },
      data: {
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        updatedAt: new Date(),
        updatedById: ctx.userId,
      },
      include: {
        profile: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
          },
        },
        _count: { select: { likes: true, replies: true } },
      },
    });

    if (dto.content !== undefined) {
      await this.notifyMentionedUsers({
        content: dto.content,
        authorUserId: ctx.userId,
        authorProfileId: ctx.profileId,
        commentId: updatedComment.id,
        postId: updatedComment.postId,
      });
    }

    return updatedComment;
  }

  async remove(id: string, ctx: TCtx) {
    const existing = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, profileId: true, postId: true },
    });

    if (!existing) throw new NotFoundException('Comment not found');

    const post = await this.prisma.post.findUnique({
      where: { id: existing.postId },
      select: { profileId: true },
    });

    if (!post) throw new NotFoundException('Post not found');

    const isCommentAuthor = existing.profileId === ctx.profileId;
    const isPostOwner = post.profileId === ctx.profileId;

    if (!isCommentAuthor && !isPostOwner) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.comment.delete({ where: { id } });
  }

  async likeComment(id: string, ctx: TCtx) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, postId: true },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }
    await this.postAccess.ensureCanAccessPost(comment.postId, ctx.profileId);

    const existingLike = await this.prisma.commentLike.findUnique({
      where: {
        commentId_profileId: {
          commentId: id,
          profileId: ctx.profileId,
        },
      },
    });

    if (existingLike) {
      throw new BadRequestException('Comment already liked');
    }

    const now = new Date();

    return this.prisma.commentLike.create({
      data: {
        id: randomUUID(),
        commentId: id,
        profileId: ctx.profileId,
        createdAt: now,
        updatedAt: now,
        createdById: ctx.userId,
        updatedById: null,
      },
    });
  }

  async unlikeComment(id: string, ctx: TCtx) {
    const comment = await this.prisma.comment.findUnique({
      where: { id },
      select: { id: true, postId: true },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    await this.postAccess.ensureCanAccessPost(comment.postId, ctx.profileId);

    const existingLike = await this.prisma.commentLike.findUnique({
      where: {
        commentId_profileId: {
          commentId: id,
          profileId: ctx.profileId,
        },
      },
    });

    if (!existingLike) {
      throw new NotFoundException('Comment like not found');
    }

    return this.prisma.commentLike.delete({
      where: {
        commentId_profileId: {
          commentId: id,
          profileId: ctx.profileId,
        },
      },
    });
  }
  private extractMentionedUsernames(content: string): string[] {
    const matches = content.match(/@([a-zA-Z0-9_]+)/g) ?? [];

    return Array.from(new Set(matches.map((match) => match.slice(1))));
  }

  private async notifyMentionedUsers(params: {
    content: string;
    authorUserId: string;
    authorProfileId: string;
    commentId: string;
    postId: string;
  }) {
    const usernames = this.extractMentionedUsernames(params.content);

    if (!usernames.length) {
      return;
    }

    const profiles = await this.usersRepository.findProfilesByUsernames(
      usernames
    );

    const recipients = profiles.filter(
      (profile) => profile.id !== params.authorProfileId
    );

    for (const profile of recipients) {
      await this.notificationsService.createAndEmit(
        {
          type: 'mention',
          title: 'You were mentioned',
          message: `You were mentioned in a comment`,
          data: {
            commentId: params.commentId,
            postId: params.postId,
            mentionedProfileId: profile.id,
            mentionedUsername: profile.username,
          },
        },
        { userId: profile.userId }
      );
    }
  }
}
