import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import {
  CreateProfileRecordInput,
  UpdateAccountRecordInput,
  UpdateProfileRecordInput,
} from '../types/users.types';
import { CreateUserRecordInput } from '../types/users.types';
import { CreateAccountRecordInput } from '../types/users.types';
import { UpdateUserRecordInput } from '../types/users.types';

@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  async createUser(data: CreateUserRecordInput) {
    return this.prisma.user.create({ data });
  }

  async createAccount(data: CreateAccountRecordInput) {
    return this.prisma.account.create({ data });
  }

  async createProfile(data: CreateProfileRecordInput) {
    return this.prisma.profile.create({ data });
  }

  async findUsersBasic() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        role: true,
        disabled: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findUserBasicById(id: string) {
    return this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        role: true,
        disabled: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findAccountsByUserIds(userIds: string[]) {
    return this.prisma.account.findMany({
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
  }

  async findProfilesByUserIds(userIds: string[]) {
    return this.prisma.profile.findMany({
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
  }

  async findAccountsByUserId(userId: string) {
    return this.prisma.account.findMany({
      where: { userId },
      select: {
        id: true,
        userId: true,
        email: true,
        provider: true,
        providerId: true,
        lastLoginAt: true,
      },
    });
  }

  async findProfilesByUserId(userId: string) {
    return this.prisma.profile.findMany({
      where: { userId },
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
  }

  async updateUser(id: string, data: UpdateUserRecordInput) {
    return this.prisma.user.update({
      where: { id },
      data,
    });
  }

  async findFirstAccountIdByUserId(userId: string) {
    return this.prisma.account.findFirst({
      where: { userId },
      select: { id: true },
    });
  }

  async updateAccount(id: string, data: UpdateAccountRecordInput) {
    return this.prisma.account.update({
      where: { id },
      data,
    });
  }

  async findFirstProfileIdByUserId(userId: string) {
    return this.prisma.profile.findFirst({
      where: { userId },
      select: { id: true },
    });
  }

  async updateProfile(id: string, data: UpdateProfileRecordInput) {
    return this.prisma.profile.update({
      where: { id },
      data,
    });
  }

  async deleteUser(id: string) {
    return this.prisma.user.delete({
      where: { id },
    });
  }

  async findProfileById(profileId: string) {
    return this.prisma.profile.findUnique({
      where: { id: profileId },
      select: {
        id: true,
        isPublic: true,
        deleted: true,
      },
    });
  }

  async findProfilesByUsernames(usernames: string[]) {
    if (!usernames.length) {
      return [];
    }

    return this.prisma.profile.findMany({
      where: {
        deleted: false,
        username: { in: usernames },
      },
      select: {
        id: true,
        userId: true,
        username: true,
        displayName: true,
      },
    });
  }

  async deleteUserWithRelations(id: string) {
    return this.prisma.$transaction(async (tx) => {
      await tx.asset.deleteMany({
        where: {
          createdById: id,
        },
      });

      await tx.post.deleteMany({
        where: {
          createdById: id,
        },
      });

      await tx.profile.deleteMany({
        where: {
          userId: id,
        },
      });

      await tx.account.deleteMany({
        where: {
          userId: id,
        },
      });

      return tx.user.delete({
        where: {
          id,
        },
      });
    });
  }
}
