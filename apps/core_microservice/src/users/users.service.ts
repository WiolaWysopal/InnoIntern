import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { randomUUID } from 'crypto';
import { AuthProvider, UserRole } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  health() {
    return { ok: true, module: 'users' };
  }

  async create(dto: CreateUserDto) {
    const userId = randomUUID();
    const accountId = randomUUID();
    const profileId = randomUUID();

    // createBy/updatedBy - for basic CRUD, I set createdById = userId (self).
    // When authorization come - req.user.id.
    const createdById = userId;

    await this.prisma.user.create({
      data: {
        id: userId,
        role: dto.role ?? UserRole.User,
        disabled: dto.disabled ?? false,
        updatedAt: new Date(),
        createdById: null,
        updatedById: null,
      },
    });

    await this.prisma.account.create({
      data: {
        id: accountId,
        userId,
        email: dto.email,
        passwordHash: dto.passwordHash,
        provider: dto.provider ?? AuthProvider.local,
        providerId: dto.providerId ?? null,
        lastLoginAt: null,
        updatedAt: new Date(),
        createdById,
        updatedById: null,
      },
    });

    await this.prisma.profile.create({
      data: {
        id: profileId,
        userId,
        username: dto.username,
        displayName: dto.displayName,
        birthday: new Date(dto.birthday),
        bio: dto.bio ?? null,
        avatarUrl: dto.avatarUrl ?? null,
        isPublic: dto.isPublic ?? true,
        deleted: false,
        updatedAt: new Date(),
        createdById,
        updatedById: null,
      },
    });

    return this.findOne(userId);
  }

  async findAll() {
    const users = await this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        role: true,
        disabled: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    // Dociągamy powiązane dane po userId (bez relacji na User)
    const userIds = users.map((u) => u.id);

    const accounts = await this.prisma.account.findMany({
      where: { userId: { in: userIds } },
      select: {
        id: true,
        userId: true,
        email: true,
        provider: true,
        providerId: true,
        lastLoginAt: true,
      },
    });

    const profiles = await this.prisma.profile.findMany({
      where: { userId: { in: userIds } },
      select: {
        id: true,
        userId: true,
        username: true,
        displayName: true,
        birthday: true,
        bio: true,
        avatarUrl: true,
        isPublic: true,
        deleted: true,
      },
    });

    // Składamy wynik
    return users.map((u) => ({
      ...u,
      accounts: accounts.filter((a) => a.userId === u.id),
      profiles: profiles.filter((p) => p.userId === u.id),
    }));
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        role: true,
        disabled: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) throw new NotFoundException('User not found');

    const accounts = await this.prisma.account.findMany({
      where: { userId: id },
      select: {
        id: true,
        userId: true,
        email: true,
        provider: true,
        providerId: true,
        lastLoginAt: true,
      },
    });

    const profiles = await this.prisma.profile.findMany({
      where: { userId: id },
      select: {
        id: true,
        userId: true,
        username: true,
        displayName: true,
        birthday: true,
        bio: true,
        avatarUrl: true,
        isPublic: true,
        deleted: true,
      },
    });

    return { ...user, accounts, profiles };
  }

  async update(id: string, dto: UpdateUserDto) {
    // upewnij się, że istnieje
    await this.findOne(id);

    // Aktualizacja User
    await this.prisma.user.update({
      where: { id },
      data: {
        role: dto.role ?? undefined,
        disabled: dto.disabled ?? undefined,
        updatedAt: new Date(),
        // updatedById: ... (w wersji z auth z req.user.id)
      },
    });

    // Aktualizacja Account (w basic CRUD: aktualizujemy pierwsze konto)
    if (
      dto.email !== undefined ||
      dto.passwordHash !== undefined ||
      dto.provider !== undefined ||
      dto.providerId !== undefined
    ) {
      const account = await this.prisma.account.findFirst({
        where: { userId: id },
        select: { id: true },
      });
      if (account) {
        await this.prisma.account.update({
          where: { id: account.id },
          data: {
            email: dto.email ?? undefined,
            passwordHash: dto.passwordHash ?? undefined,
            provider: dto.provider ?? undefined,
            providerId: dto.providerId ?? undefined,
            updatedAt: new Date(),
          },
        });
      }
    }

    // Aktualizacja Profile (w basic CRUD: aktualizujemy pierwszy profil)
    if (
      dto.username !== undefined ||
      dto.displayName !== undefined ||
      dto.birthday !== undefined ||
      dto.bio !== undefined ||
      dto.avatarUrl !== undefined ||
      dto.isPublic !== undefined
    ) {
      const profile = await this.prisma.profile.findFirst({
        where: { userId: id },
        select: { id: true },
      });
      if (profile) {
        await this.prisma.profile.update({
          where: { id: profile.id },
          data: {
            username: dto.username ?? undefined,
            displayName: dto.displayName ?? undefined,
            birthday: dto.birthday ? new Date(dto.birthday) : undefined,
            bio: dto.bio ?? undefined,
            avatarUrl: dto.avatarUrl ?? undefined,
            isPublic: dto.isPublic ?? undefined,
            updatedAt: new Date(),
          },
        });
      }
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    // upewnij się, że istnieje
    await this.findOne(id);

    // Account/Profile mają onDelete: Cascade po userId, więc delete user usuwa resztę
    await this.prisma.user.delete({ where: { id } });

    return { ok: true, deletedUserId: id };
  }
}
