import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { AuthProvider, UserRole } from '@prisma/client';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersRepository } from './repository/users.repository';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly usersRepository: UsersRepository) {}

  health() {
    return { ok: true, module: 'users' };
  }

  async create(dto: CreateUserDto) {
    const userId = randomUUID();
    const accountId = randomUUID();
    const profileId = randomUUID();
    const now = new Date();

    // basic CRUD version: self-created
    const createdById = userId;

    await this.usersRepository.createUser({
      id: userId,
      role: dto.role ?? UserRole.User,
      disabled: dto.disabled ?? false,
      updatedAt: now,
      createdById: null,
      updatedById: null,
    });

    await this.usersRepository.createAccount({
      id: accountId,
      userId,
      email: dto.email,
      passwordHash: dto.passwordHash,
      provider: dto.provider ?? AuthProvider.local,
      providerId: dto.providerId ?? null,
      lastLoginAt: null,
      updatedAt: now,
      createdById,
      updatedById: null,
    });

    try {
      await this.usersRepository.createProfile({
        id: profileId,
        userId,
        username: dto.username,
        displayName: dto.displayName,
        birthday: new Date(dto.birthday),
        bio: dto.bio ?? null,
        avatarUrl: dto.avatarUrl ?? null,
        isPublic: dto.isPublic ?? true,
        deleted: false,
        updatedAt: now,
        createdById,
        updatedById: null,
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002'
      ) {
        throw new ConflictException('Username already exists');
      }

      throw err;
    }

    return this.findOne(userId);
  }

  async findAll() {
    const users = await this.usersRepository.findUsersBasic();

    const userIds = users.map((u) => u.id);

    if (userIds.length === 0) {
      return [];
    }

    const accounts = await this.usersRepository.findAccountsByUserIds(userIds);
    const profiles = await this.usersRepository.findProfilesByUserIds(userIds);

    return users.map((user) => ({
      ...user,
      accounts: accounts.filter((account) => account.userId === user.id),
      profiles: profiles.filter((profile) => profile.userId === user.id),
    }));
  }

  async findOne(id: string) {
    const user = await this.usersRepository.findUserBasicById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const accounts = await this.usersRepository.findAccountsByUserId(id);
    const profiles = await this.usersRepository.findProfilesByUserId(id);

    return {
      ...user,
      accounts,
      profiles,
    };
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.ensureExists(id);

    const now = new Date();

    await this.usersRepository.updateUser(id, {
      role: dto.role ?? undefined,
      disabled: dto.disabled ?? undefined,
      updatedAt: now,
    });

    if (
      dto.email !== undefined ||
      dto.passwordHash !== undefined ||
      dto.provider !== undefined ||
      dto.providerId !== undefined
    ) {
      const account = await this.usersRepository.findFirstAccountIdByUserId(id);

      if (account) {
        await this.usersRepository.updateAccount(account.id, {
          email: dto.email ?? undefined,
          passwordHash: dto.passwordHash ?? undefined,
          provider: dto.provider ?? undefined,
          providerId: dto.providerId ?? undefined,
          updatedAt: now,
        });
      }
    }

    if (
      dto.username !== undefined ||
      dto.displayName !== undefined ||
      dto.birthday !== undefined ||
      dto.bio !== undefined ||
      dto.avatarUrl !== undefined ||
      dto.isPublic !== undefined
    ) {
      const profile = await this.usersRepository.findFirstProfileIdByUserId(id);

      if (profile) {
        await this.usersRepository.updateProfile(profile.id, {
          username: dto.username ?? undefined,
          displayName: dto.displayName ?? undefined,
          birthday: dto.birthday ? new Date(dto.birthday) : undefined,
          bio: dto.bio ?? undefined,
          avatarUrl: dto.avatarUrl ?? undefined,
          isPublic: dto.isPublic ?? undefined,
          updatedAt: now,
        });
      }
    }

    return this.findOne(id);
  }

  async remove(id: string) {
    await this.ensureExists(id);

    await this.usersRepository.deleteUserWithRelations(id);

    return { ok: true, deletedUserId: id };
  }

  private async ensureExists(id: string) {
    const user = await this.usersRepository.findUserBasicById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }
}
