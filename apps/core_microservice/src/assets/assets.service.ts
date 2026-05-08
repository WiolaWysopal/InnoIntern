import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import { unlink } from 'fs/promises';

type Ctx = {
  userId: string;
  profileId: string;
};

@Injectable()
export class AssetsService {
  constructor(private readonly prisma: PrismaService) {}

  async uploadMany(files: Express.Multer.File[], ctx: Ctx) {
    const now = new Date();

    const created = await Promise.all(
      files.map((file, index) =>
        this.prisma.asset.create({
          data: {
            id: randomUUID(),
            fileName: file.originalname,
            filePath: file.path,
            fileType: file.mimetype,
            fileSize: file.size,
            orderIndex: index,
            createdAt: now,
            updatedAt: now,
            createdById: ctx.userId,
            updatedById: null,
          },
        })
      )
    );

    return created.map((asset) => ({
      ...asset,
      url: `/uploads/posts/${asset.filePath.split('/').pop()}`,
    }));
  }

  async findMine(ctx: Pick<Ctx, 'userId'>) {
    const assets = await this.prisma.asset.findMany({
      where: {
        createdById: ctx.userId,
      },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    });

    return assets.map((asset) => ({
      ...asset,
      url: `/uploads/posts/${asset.filePath.split('/').pop()}`,
    }));
  }

  async findOne(id: string, ctx: Pick<Ctx, 'userId'>) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
    });

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    if (asset.createdById !== ctx.userId) {
      throw new ForbiddenException('Access denied');
    }

    return {
      ...asset,
      url: `/uploads/posts/${asset.filePath.split('/').pop()}`,
    };
  }

  async remove(id: string, ctx: Pick<Ctx, 'userId'>) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
      include: {
        posts: true,
      },
    });

    if (!asset) {
      throw new NotFoundException('Asset not found');
    }

    if (asset.createdById !== ctx.userId) {
      throw new ForbiddenException('Access denied');
    }

    if (asset.posts.length > 0) {
      throw new ForbiddenException('Cannot delete asset attached to a post');
    }

    await this.prisma.asset.delete({
      where: { id },
    });

    try {
      await unlink(asset.filePath);
    } catch {
      // ignorujemy błąd usunięcia pliku z dysku
    }

    return { success: true, id };
  }
}
