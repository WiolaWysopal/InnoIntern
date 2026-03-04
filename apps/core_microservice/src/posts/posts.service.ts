import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@org/db';
import { CreatePostDto } from './dto/create-post.dto';
import { UpdatePostDto } from './dto/update-post.dto';
import { randomUUID } from 'crypto';

type Ctx = {
  userId: string;
  profileId: string;
};

@Injectable()
export class PostsService {
  health() {
    return { ok: true, module: 'posts' };
  }

  constructor(private readonly prisma: PrismaService) {}
  async create(dto: CreatePostDto, ctx: Ctx) {
    const now = new Date();

    return this.prisma.post.create({
      data: {
        id: randomUUID(),
        profileId: ctx.profileId,
        content: dto.content,
        isArchived: dto.isArchived ?? false,
        createdAt: now,
        updatedAt: now,
        createdById: ctx.userId,
        updatedById: null,
      },
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async findAll(
    ctx: Pick<Ctx, 'profileId'>,
    opts?: { includeArchived?: boolean }
  ) {
    return this.prisma.post.findMany({
      where: {
        profileId: ctx.profileId,
        ...(opts?.includeArchived ? {} : { isArchived: false }),
      },
      orderBy: { createdAt: 'desc' },
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async findOne(id: string, ctx: Pick<Ctx, 'profileId'>) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });

    if (!post) throw new NotFoundException('Post not found');
    if (post.profileId !== ctx.profileId)
      throw new ForbiddenException('Access denied');

    return post;
  }

  async update(id: string, dto: UpdatePostDto, ctx: Ctx) {
    const existing = await this.prisma.post.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Post not found');
    if (existing.profileId !== ctx.profileId)
      throw new ForbiddenException('Access denied');

    return this.prisma.post.update({
      where: { id },
      data: {
        ...(dto.content !== undefined ? { content: dto.content } : {}),
        ...(dto.isArchived !== undefined ? { isArchived: dto.isArchived } : {}),
        updatedAt: new Date(),
        updatedById: ctx.userId,
      },
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async remove(id: string, ctx: Pick<Ctx, 'profileId'>) {
    const existing = await this.prisma.post.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Post not found');
    if (existing.profileId !== ctx.profileId)
      throw new ForbiddenException('Access denied');

    return this.prisma.post.delete({ where: { id } });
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

  async setArchived(id: string, archived: boolean, ctx: Ctx) {
    const existing = await this.prisma.post.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Post not found');
    if (existing.profileId !== ctx.profileId) {
      throw new ForbiddenException('Access denied');
    }

    return this.prisma.post.update({
      where: { id },
      data: {
        isArchived: archived,
        updatedAt: new Date(),
        updatedById: ctx.userId,
      },
      include: {
        assets: true,
        _count: { select: { likes: true, comments: true } },
      },
    });
  }

  async feed(
    ctx: Pick<Ctx, 'profileId'>,
    paging?: { page?: number; limit?: number }
  ) {
    const { skip, take, page, limit } = this.normalizePaging(paging);

    const follows = await this.prisma.profileFollow.findMany({
      where: { followerProfileId: ctx.profileId, accepted: true },
      select: { followedProfileId: true },
    });

    const followedIds = follows.map((f) => f.followedProfileId);
    const profileIds = Array.from(new Set([ctx.profileId, ...followedIds]));

    const where = {
      isArchived: false,
      profileId: { in: profileIds },
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take,
        include: {
          assets: true,
          _count: { select: { likes: true, comments: true } },
        },
      }),
      this.prisma.post.count({ where }),
    ]);

    return { items, total, page, limit };
  }

  async search(
    ctx: Pick<Ctx, 'profileId'>,
    q: string,
    paging?: { page?: number; limit?: number }
  ) {
    const query = (q ?? '').trim();
    if (!query) throw new BadRequestException('Missing q query param');

    const { skip, take, page, limit } = this.normalizePaging(paging);

    const follows = await this.prisma.profileFollow.findMany({
      where: { followerProfileId: ctx.profileId, accepted: true },
      select: { followedProfileId: true },
    });

    const profileIds = Array.from(
      new Set([ctx.profileId, ...follows.map((f) => f.followedProfileId)])
    );

    const where = {
      isArchived: false,
      profileId: { in: profileIds },
      content: { contains: query, mode: 'insensitive' as const },
    };

    const [items, total] = await this.prisma.$transaction([
      this.prisma.post.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip,
        take,
        include: {
          assets: true,
          _count: { select: { likes: true, comments: true } },
        },
      }),
      this.prisma.post.count({ where }),
    ]);

    return { items, total, page, limit, q: query };
  }
}
