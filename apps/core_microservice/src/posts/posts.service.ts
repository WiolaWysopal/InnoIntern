import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PostsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.post.findMany({
      include: {
        author: true,
        comments: true,
        assets: true,
        likes: true,
      },
    });
  }

  findOne(id: number) {
    return this.prisma.post.findUnique({
      where: { id },
      include: { author: true, comments: true, assets: true, likes: true },
    });
  }

  create(data: { title: string; content?: string; authorId: number }) {
    return this.prisma.post.create({ data });
  }

  update(id: number, data: Partial<{ title: string; content?: string }>) {
    return this.prisma.post.update({
      where: { id },
      data,
    });
  }

  delete(id: number) {
    return this.prisma.post.delete({ where: { id } });
  }
}
