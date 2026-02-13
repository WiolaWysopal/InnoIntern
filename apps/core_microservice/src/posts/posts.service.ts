import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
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

  async findAll(ctx: Pick<Ctx, 'profileId'>, opts?: { includeArchived?: boolean }) {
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
    if (post.profileId !== ctx.profileId) throw new ForbiddenException('Access denied');

    return post;
  }

  async update(id: string, dto: UpdatePostDto, ctx: Ctx) {
    const existing = await this.prisma.post.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Post not found');
    if (existing.profileId !== ctx.profileId) throw new ForbiddenException('Access denied');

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
    if (existing.profileId !== ctx.profileId) throw new ForbiddenException('Access denied');

    return this.prisma.post.delete({ where: { id } });
  }
}
