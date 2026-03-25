import { Injectable } from '@nestjs/common';
import { PrismaService } from '@org/db';
import {
  TCreatePostRecordInput,
  TFindPostsOptions,
  TUpdatePostRecordInput,
} from '../types/posts.repository.types';
import { randomUUID } from 'crypto';

@Injectable()
export class PostsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: TCreatePostRecordInput) {
    const { assetIds = [], ...postData } = data;

    return this.prisma.post.create({
      data: {
        ...postData,
        assets: assetIds.length
          ? {
              create: assetIds.map((assetId, index) => ({
                id: randomUUID(),
                assetId,
                orderIndex: index,
                createdAt: postData.createdAt,
                updatedAt: postData.updatedAt,
                createdById: postData.createdById,
                updatedById: postData.updatedById,
              })),
            }
          : undefined,
      },
      include: {
        assets: {
          include: {
            asset: true,
          },
          orderBy: {
            orderIndex: 'asc',
          },
        },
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
        assets: {
          include: {
            asset: true,
          },
          orderBy: {
            orderIndex: 'asc',
          },
        },
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async findById(id: string) {
    return this.prisma.post.findUnique({
      where: { id },
      include: {
        assets: {
          include: {
            asset: true,
          },
          orderBy: {
            orderIndex: 'asc',
          },
        },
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
        assets: {
          include: {
            asset: true,
          },
          orderBy: {
            orderIndex: 'asc',
          },
        },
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
          assets: {
            include: {
              asset: true,
            },
            orderBy: {
              orderIndex: 'asc',
            },
          },
          _count: { select: { likes: true, comments: true } },
        },
      }),
      this.prisma.post.count({ where }),
    ]);

    return { items, total };
  }
  async findAssetsOwnedByUser(assetIds: string[], userId: string) {
    if (!assetIds.length) {
      return [];
    }

    return this.prisma.asset.findMany({
      where: {
        id: { in: assetIds },
        createdById: userId,
      },
      select: {
        id: true,
      },
    });
  }

  async replacePostAssets(
    postId: string,
    assetIds: string[],
    ctx: { userId: string }
  ) {
    const now = new Date();

    await this.prisma.$transaction([
      this.prisma.postAsset.deleteMany({
        where: { postId },
      }),
      ...(assetIds.length
        ? [
            this.prisma.postAsset.createMany({
              data: assetIds.map((assetId, index) => ({
                id: randomUUID(),
                postId,
                assetId,
                orderIndex: index,
                createdAt: now,
                updatedAt: now,
                createdById: ctx.userId,
                updatedById: null,
              })),
            }),
          ]
        : []),
    ]);

    return this.findById(postId);
  }

  async findPostLike(postId: string, profileId: string) {
    return this.prisma.postLike.findUnique({
      where: {
        postId_profileId: {
          postId,
          profileId,
        },
      },
    });
  }

  async createPostLike(data: {
    id: string;
    postId: string;
    profileId: string;
    createdAt: Date;
    updatedAt: Date;
    createdById: string;
    updatedById: string | null;
  }) {
    return this.prisma.postLike.create({
      data,
    });
  }

  async deletePostLike(postId: string, profileId: string) {
    return this.prisma.postLike.delete({
      where: {
        postId_profileId: {
          postId,
          profileId,
        },
      },
    });
  }

  async findPostOwnerProfile(id: string) {
    return this.prisma.post.findUnique({
      where: { id },
      select: {
        id: true,
        profileId: true,
        isArchived: true,
        profile: {
          select: {
            id: true,
            isPublic: true,
            deleted: true,
          },
        },
      },
    });
  }

  async isAcceptedFollower(
    followerProfileId: string,
    followedProfileId: string
  ) {
    const follow = await this.prisma.profileFollow.findUnique({
      where: {
        followerProfileId_followedProfileId: {
          followerProfileId,
          followedProfileId,
        },
      },
      select: {
        accepted: true,
      },
    });

    return follow?.accepted === true;
  }
}
