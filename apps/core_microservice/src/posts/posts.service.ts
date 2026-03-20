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

@Injectable()
export class PostsService {
  constructor(private readonly postsRepository: PostsRepository) {}

  health() {
    return { ok: true, module: 'posts' };
  }

  async create(dto: CreatePostDto, ctx: TCtx) {
    const now = new Date();

    return this.postsRepository.create({
      id: randomUUID(),
      profileId: ctx.profileId,
      content: dto.content,
      isArchived: dto.isArchived ?? false,
      createdAt: now,
      updatedAt: now,
      createdById: ctx.userId,
      updatedById: null,
    });
  }

  async findAll(
    ctx: Pick<TCtx, 'profileId'>,
    opts?: { includeArchived?: boolean }
  ) {
    return this.postsRepository.findManyByProfileId(ctx.profileId, opts);
  }

  async findOne(id: string, ctx: Pick<TCtx, 'profileId'>) {
    const post = await this.postsRepository.findById(id);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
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

    return this.postsRepository.update(id, {
      ...(dto.content !== undefined ? { content: dto.content } : {}),
      ...(dto.isArchived !== undefined ? { isArchived: dto.isArchived } : {}),
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });
  }

  async remove(id: string, ctx: Pick<TCtx, 'profileId'>) {
    const existing = await this.postsRepository.findBasicById(id);

    if (!existing) {
      throw new NotFoundException('Post not found');
    }

    if (existing.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    return this.postsRepository.delete(id);
  }

  // PAGINACJA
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

  async setArchived(id: string, archived: boolean, ctx: TCtx) {
    const existing = await this.postsRepository.findBasicById(id);

    if (!existing) {
      throw new NotFoundException('Post not found');
    }

    if (existing.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    return this.postsRepository.update(id, {
      isArchived: archived,
      updatedAt: new Date(),
      updatedById: ctx.userId,
    });
  }

  async feed(
    ctx: Pick<TCtx, 'profileId'>,
    paging?: { page?: number; limit?: number }
  ) {
    const { skip, take, page, limit } = this.normalizePaging(paging);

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

    return { items, total, page, limit };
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

    return { items, total, page, limit, q: query };
  }
}
