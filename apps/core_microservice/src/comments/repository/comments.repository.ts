import { Injectable } from '@nestjs/common';
import { PrismaService } from '@org/db';
import {
  CreateCommentRecordInput,
  FindCommentsQuery,
  UpdateCommentRecordInput,
} from '../types/comments.types';

@Injectable()
export class CommentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPostBasicById(id: string) {
    return this.prisma.post.findUnique({
      where: { id },
      select: {
        id: true,
        isArchived: true,
      },
    });
  }

  async findCommentBasicById(id: string) {
    return this.prisma.comment.findUnique({
      where: { id },
      select: {
        id: true,
        postId: true,
        profileId: true,
      },
    });
  }

  async create(data: CreateCommentRecordInput) {
    return this.prisma.comment.create({
      data,
      include: {
        _count: { select: { likes: true, replies: true } },
      },
    });
  }

  async findMany(profileId: string, query?: FindCommentsQuery) {
    const where = query?.postId
      ? {
          postId: query.postId,
          ...(query.parentCommentId !== undefined
            ? { parentCommentId: query.parentCommentId }
            : {}),
        }
      : {
          profileId,
        };

    return this.prisma.comment.findMany({
      where,
      orderBy: { createdAt: 'asc' },
      include: {
        _count: { select: { likes: true, replies: true } },
      },
    });
  }

  async findById(id: string) {
    return this.prisma.comment.findUnique({
      where: { id },
      include: {
        _count: { select: { likes: true, replies: true } },
      },
    });
  }

  async update(id: string, data: UpdateCommentRecordInput) {
    return this.prisma.comment.update({
      where: { id },
      data,
      include: {
        _count: { select: { likes: true, replies: true } },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.comment.delete({
      where: { id },
    });
  }
}
