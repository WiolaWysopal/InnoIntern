import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

import type { StringValue } from 'ms';
import { Prisma } from '@prisma/client';
import { ConfigService } from '@nestjs/config';
import { UserRole, AuthProvider } from '@prisma/client';

type AccessPayload = {
  sub: string; // userId
  profileId: string; // profileId
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly configService: ConfigService
  ) {}

  private accessSecret() {
    const accessSecret = this.configService.get<string>('JWT_ACCESS_SECRET');

    if (!accessSecret) {
      throw new Error('Missing JWT_ACCESS_SECRET');
    }

    return accessSecret;
  }

  private accessExpiresIn(): StringValue {
    return (this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') ??
      '15m') as StringValue;
  }

  private refreshTtlDays() {
    return Number(
      this.configService.get<string>('REFRESH_TOKEN_TTL_DAYS') ?? '30'
    );
  }

  private signAccessToken(payload: AccessPayload) {
    return this.jwt.sign(payload, {
      secret: this.accessSecret(),
      expiresIn: this.accessExpiresIn(),
    });
  }

  private async getAccountByEmail(email: string) {
    return this.prisma.account.findUnique({
      where: { email },
      select: { userId: true, passwordHash: true },
    });
  }

  private async getSomeProfileId(userId: string) {
    const profile = await this.prisma.profile.findFirst({
      where: { userId },
      select: { id: true },
    });
    if (!profile) throw new UnauthorizedException('Profile not found');
    return profile.id;
  }

  private async issueSession(userId: string) {
    const refreshTokenId = randomUUID();
    const now = new Date();
    const expiresAt = new Date(
      now.getTime() + this.refreshTtlDays() * 24 * 60 * 60 * 1000
    );

    await this.prisma.session.create({
      data: {
        id: refreshTokenId,
        userId,
        createdAt: now,
        expiresAt,
        revokedAt: null,
      },
    });

    return { refreshTokenId };
  }

  async login(dto: LoginDto) {
    const account = await this.getAccountByEmail(dto.email);
    if (!account) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, account.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const profileId = await this.getSomeProfileId(account.userId);

    const accessToken = this.signAccessToken({
      sub: account.userId,
      profileId,
    });
    const { refreshTokenId } = await this.issueSession(account.userId);

    return { accessToken, refreshTokenId };
  }

  async validate(accessToken: string) {
    try {
      const payload = this.jwt.verify<AccessPayload>(accessToken, {
        secret: this.accessSecret(),
      });

      return { valid: true, userId: payload.sub, profileId: payload.profileId };
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
  }

  async refresh(refreshTokenId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: refreshTokenId },
    });
    if (!session) throw new UnauthorizedException('Invalid refresh token');
    if (session.revokedAt)
      throw new UnauthorizedException('Refresh token revoked');
    if (session.expiresAt.getTime() < Date.now())
      throw new UnauthorizedException('Refresh token expired');

    const profileId = await this.getSomeProfileId(session.userId);
    const accessToken = this.signAccessToken({
      sub: session.userId,
      profileId,
    });

    // rotation: revoke old
    await this.prisma.session.update({
      where: { id: refreshTokenId },
      data: { revokedAt: new Date() },
    });

    // create new
    const { refreshTokenId: newId } = await this.issueSession(session.userId);

    return { accessToken, refreshTokenId: newId };
  }

  async logout(refreshTokenId: string) {
    const session = await this.prisma.session.findUnique({
      where: { id: refreshTokenId },
    });
    if (!session) return { ok: true };

    await this.prisma.session.update({
      where: { id: refreshTokenId },
      data: { revokedAt: new Date() },
    });

    return { ok: true };
  }

  async register(dto: RegisterDto) {
    const [emailTaken, usernameTaken] = await Promise.all([
      this.prisma.account.findUnique({
        where: { email: dto.email },
        select: { id: true },
      }),
      this.prisma.profile.findUnique({
        where: { username: dto.username },
        select: { id: true },
      }),
    ]);

    if (emailTaken) throw new ConflictException('Email already in use');
    if (usernameTaken) throw new ConflictException('Username already in use');

    const userId = randomUUID();
    const now = new Date();

    const birthday = new Date(dto.birthday);
    if (Number.isNaN(birthday.getTime())) {
      throw new BadRequestException('Invalid birthday');
    }

    const passwordHash = await bcrypt.hash(dto.password, 10);

    try {
      const profileId = await this.prisma.$transaction(async (tx) => {
        // 1) User (auth.users)
        await tx.user.create({
          data: {
            id: userId,
            role: UserRole.User,
            disabled: false,
            createdAt: now,
            updatedAt: now,
            createdById: null,
            updatedById: null,
          },
          select: { id: true },
        });

        // 2) Account (auth.accounts)
        await tx.account.create({
          data: {
            id: randomUUID(),
            userId,
            email: dto.email,
            passwordHash,
            provider: AuthProvider.local,
            providerId: null,
            lastLoginAt: null,
            createdAt: now,
            updatedAt: now,
            createdById: userId,
            updatedById: null,
          },
          select: { id: true },
        });

        // 3) Profile (main.profiles)
        const profile = await tx.profile.create({
          data: {
            id: randomUUID(),
            userId,
            username: dto.username,
            displayName: dto.displayName ?? dto.username,
            birthday,
            bio: null,
            avatarUrl: null,
            isPublic: true,
            deleted: false,
            createdAt: now,
            updatedAt: now,
            createdById: userId,
            updatedById: null,
          },
          select: { id: true },
        });

        return profile.id;
      });

      const accessToken = this.signAccessToken({ sub: userId, profileId });
      const { refreshTokenId } = await this.issueSession(userId);

      return { accessToken, refreshTokenId };
    } catch (e: unknown) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      ) {
        throw new ConflictException('Email or username already in use');
      }

      if (e instanceof Error) {
        throw e;
      }

      throw new BadRequestException('Registration failed');
    }
  }
}
