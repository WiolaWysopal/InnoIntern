import { Injectable } from '@nestjs/common';
import { PrismaService } from '@org/db';

@Injectable()
export class HealthService {
  constructor(private prisma: PrismaService) {}

  async db() {
    return {
      users: await this.prisma.user.count(),
    };
  }
}
