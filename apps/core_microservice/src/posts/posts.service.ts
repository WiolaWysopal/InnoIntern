import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { PostsRepository } from './repository/posts.repository';
import { TCtx } from './types/context.type';
import { PostAccessHelper } from './helpers/post-access.helper';
import { UsersRepository } from '../users/repository/users.repository';
import { NotificationsService } from '../notifications/notifications.service';
import { PostsCacheRepository } from './repository/posts-cache.repository';

@Injectable()
export class PostsService {
  constructor(
    private readonly postsRepository: PostsRepository,
    private readonly postAccess: PostAccessHelper,
    private readonly usersRepository: UsersRepository,
    private readonly notificationsService: NotificationsService,
    private readonly postsCacheRepository: PostsCacheRepository
  ) {}

  health() {
    return { ok: true, module: 'posts' };
  }

  private normalizePaging(p?: { page?: number; limit?: number }) {
    const page = p?.page ?? 1;
    const limit = p?.limit ?? 20;

    if (!Number.isFinite(page) || page < 1) {
      throw new BadRequestException('page must be a number >= 1');
    }

    if (!Number.isFinite(limit) || limit < 1 || limit > 50) {
      throw new BadRequestException('limit must be a number between 1 and 50');
    }

    const skip = (page - 1) * limit;
    return { page, limit, skip, take: limit };
  }

  private normalizeAssetIds(assetIds?: string[]) {
    if (assetIds === undefined) {
      return undefined;
    }

    return Array.from(
      new Set(assetIds.map((id) => id.trim()).filter((id) => id.length > 0))
    );
  }

  private async validateOwnedAssets(
    assetIds: string[] | undefined,
    userId: string
  ) {
    const normalizedAssetIds = this.normalizeAssetIds(assetIds);

    if (normalizedAssetIds === undefined) {
      return undefined;
    }

    if (normalizedAssetIds.length === 0) {
      return [];
    }

    const ownedAssets = await this.postsRepository.findAssetsOwnedByUser(
      normalizedAssetIds,
      userId
    );

    if (ownedAssets.length !== normalizedAssetIds.length) {
      throw new BadRequestException(
        'Some assets do not exist or do not belong to the authenticated user'
      );
    }

    return normalizedAssetIds;
  }

  async create(dto: CreatePostDto, ctx: TCtx) {
    const now = new Date();
    const assetIds = await this.validateOwnedAssets(dto.assetIds, ctx.userId);

    const createdPost = await this.postsRepository.create({
      id: randomUUID(),
      profileId: ctx.profileId,
      content: dto.content,
      isArchived: dto.isArchived ?? false,
      createdAt: now,
      updatedAt: now,
      createdById: ctx.userId,
      updatedById: null,
      assetIds,
    });

    await this.postsCacheRepository.clearProfileCache(ctx.profileId);

    await this.notifyMentionedUsers({
      content: dto.content,
      authorUserId: ctx.userId,
      authorProfileId: ctx.profileId,
      postId: createdPost.id,
    });

    return createdPost;
  }

  async findAll(
    ctx: Pick<TCtx, 'profileId'>,
    opts?: { includeArchived?: boolean }
  ) {
    return this.postsRepository.findManyByProfileId(ctx.profileId, opts);
  }

  async findByProfile(profileId: string, ctx: Pick<TCtx, 'profileId'>) {
    const profile = await this.usersRepository.findProfileById(profileId);

    if (!profile || profile.deleted) {
      throw new NotFoundException('Profile not found');
    }

    const isOwnProfile = profile.id === ctx.profileId;

    if (!isOwnProfile && !profile.isPublic) {
      const isFollower = await this.postsRepository.isAcceptedFollower(
        ctx.profileId,
        profile.id
      );

      if (!isFollower) {
        return [];
      }
    }

    return this.postsRepository.findManyByProfileId(profileId, {
      includeArchived: isOwnProfile,
    });
  }

  async findOne(id: string, ctx: Pick<TCtx, 'profileId'>) {
    await this.postAccess.ensureCanAccessPost(id, ctx.profileId);

    const post = await this.postsRepository.findById(id);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    return post;
  }

  async update(id: string, dto: UpdatePostDto, ctx: TCtx) {
    const existing = await this.postsRepository.findBasicById(id);

    if (!existing) {
      throw new NotFoundException('Post not found');
    }

    if (existing.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    const assetIds =
      dto.assetIds !== undefined
        ? await this.validateOwnedAssets(dto.assetIds, ctx.userId)
        : undefined;

    const updatedPost = await this.postsRepository.update(id, {
      ...(dto.content !== undefined ? { content: dto.content } : {}),
      ...(dto.isArchived !== undefined ? { isArchived: dto.isArchived } : {}),
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });

    if (dto.content !== undefined) {
      await this.notifyMentionedUsers({
        content: dto.content,
        authorUserId: ctx.userId,
        authorProfileId: ctx.profileId,
        postId: updatedPost.id,
      });
    }

    await this.postsCacheRepository.clearProfileCache(ctx.profileId);

    if (assetIds !== undefined) {
      return this.postsRepository.replacePostAssets(id, assetIds, {
        userId: ctx.userId,
      });
    }

    return updatedPost;
  }

  async remove(id: string, ctx: Pick<TCtx, 'profileId'>) {
    const existing = await this.postsRepository.findBasicById(id);

    if (!existing) {
      throw new NotFoundException('Post not found');
    }

    if (existing.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    const deletedPost = await this.postsRepository.delete(id);

    await this.postsCacheRepository.clearProfileCache(ctx.profileId);

    return deletedPost;
  }

  async setArchived(id: string, archived: boolean, ctx: TCtx) {
    const existing = await this.postsRepository.findBasicById(id);

    if (!existing) {
      throw new NotFoundException('Post not found');
    }

    if (existing.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    const updatedPost = await this.postsRepository.update(id, {
      isArchived: archived,
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });

    await this.postsCacheRepository.clearProfileCache(ctx.profileId);

    return updatedPost;
  }

  async feed(
    ctx: Pick<TCtx, 'profileId'>,
    paging?: { page?: number; limit?: number }
  ) {
    const { skip, take, page, limit } = this.normalizePaging(paging);

    const cached = await this.postsCacheRepository.getFeed(
      ctx.profileId,
      page,
      limit
    );

    if (cached) {
      return cached;
    }

    const followedIds = await this.postsRepository.findFollowedProfileIds(
      ctx.profileId
    );

    const profileIds = Array.from(new Set([ctx.profileId, ...followedIds]));

    const where = {
      isArchived: false,
      profileId: { in: profileIds },
    };

    const { items, total } = await this.postsRepository.findFeedPosts(where, {
      skip,
      take,
    });

    const result = { items, total, page, limit };

    await this.postsCacheRepository.setFeed(ctx.profileId, page, limit, result);

    return result;
  }

  async search(
    ctx: Pick<TCtx, 'profileId'>,
    q: string,
    paging?: { page?: number; limit?: number }
  ) {
    const query = (q ?? '').trim();

    if (!query) {
      throw new BadRequestException('Missing q query param');
    }

    const { skip, take, page, limit } = this.normalizePaging(paging);

    const cached = await this.postsCacheRepository.getSearch(
      ctx.profileId,
      query,
      page,
      limit
    );

    if (cached) {
      return cached;
    }

    const followedIds = await this.postsRepository.findFollowedProfileIds(
      ctx.profileId
    );

    const profileIds = Array.from(new Set([ctx.profileId, ...followedIds]));

    const where = {
      isArchived: false,
      profileId: { in: profileIds },
      content: { contains: query, mode: 'insensitive' as const },
    };

    const { items, total } = await this.postsRepository.findFeedPosts(where, {
      skip,
      take,
    });

    const result = { items, total, page, limit, q: query };

    await this.postsCacheRepository.setSearch(
      ctx.profileId,
      query,
      page,
      limit,
      result
    );

    return result;
  }

  async likePost(id: string, ctx: TCtx) {
    await this.postAccess.ensureCanAccessPost(id, ctx.profileId);

    const existingLike = await this.postsRepository.findPostLike(
      id,
      ctx.profileId
    );

    if (existingLike) {
      throw new BadRequestException('Post already liked');
    }

    const now = new Date();

    const like = await this.postsRepository.createPostLike({
      id: randomUUID(),
      postId: id,
      profileId: ctx.profileId,
      createdAt: now,
      updatedAt: now,
      createdById: ctx.userId,
      updatedById: null,
    });

    await this.postsCacheRepository.clearProfileCache(ctx.profileId);

    return like;
  }

  async unlikePost(id: string, ctx: TCtx) {
    await this.postAccess.ensureCanAccessPost(id, ctx.profileId);

    const existingLike = await this.postsRepository.findPostLike(
      id,
      ctx.profileId
    );

    if (!existingLike) {
      throw new NotFoundException('Post like not found');
    }

    const deletedLike = await this.postsRepository.deletePostLike(
      id,
      ctx.profileId
    );

    await this.postsCacheRepository.clearProfileCache(ctx.profileId);

    return deletedLike;
  }

  private extractMentionedUsernames(content: string): string[] {
    const matches = content.match(/@([a-zA-Z0-9_]+)/g) ?? [];

    return Array.from(new Set(matches.map((match) => match.slice(1))));
  }

  private async notifyMentionedUsers(params: {
    content: string;
    authorUserId: string;
    authorProfileId: string;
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
          message: `You were mentioned in a post`,
          data: {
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
