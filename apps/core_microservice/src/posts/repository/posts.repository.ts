import { Injectable } from '@nestjs/common';
import { PrismaService } from '@org/db';
import {
  TCreatePostRecordInput,
  TFindPostsOptions,
  TUpdatePostRecordInput,
} from '../types/posts.repository.types';

@Injectable()
export class PostsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: TCreatePostRecordInput) {
    return this.prisma.post.create({
      data,
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async findManyByProfileId(profileId: string, opts?: TFindPostsOptions) {
    return this.prisma.post.findMany({
      where: {
        profileId,
        ...(opts?.includeArchived ? {} : { isArchived: false }),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async findById(id: string) {
    return this.prisma.post.findUnique({
      where: { id },
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async findBasicById(id: string) {
    return this.prisma.post.findUnique({
      where: { id },
      select: {
        id: true,
        profileId: true,
      },
    });
  }

  async update(id: string, data: TUpdatePostRecordInput) {
    return this.prisma.post.update({
      where: { id },
      data,
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.post.delete({
      where: { id },
    });
  }
}
