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

  async findFollowedProfileIds(profileId: string) {
    const follows = await this.prisma.profileFollow.findMany({
      where: {
        followerProfileId: profileId,
        accepted: true,
      },
      select: {
        followedProfileId: true,
      },
    });

    return follows.map((f) => f.followedProfileId);
  }
  async findFeedPosts(
    where: Record<string, unknown>,
    paging: { skip: number; take: number }
  ) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: paging.skip,
        take: paging.take,
        include: {
          assets: true,
          _count: { select: { likes: true, comments: true } },
        },
      }),
      this.prisma.post.count({ where }),
    ]);

    return { items, total };
  }
}
