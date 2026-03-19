import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

import type { StringValue } from 'ms';
import { Prisma } from '@prisma/client';
import { RedisAuthRepository } from './redis/redis-auth.repository';
import type { GoogleUser } from './google.strategy';
import { ConfigService } from '@nestjs/config';
import { UserRole, AuthProvider } from '@prisma/client';
import { TAccessPayload } from './types/access-payload.type';
import { AuthTokensResponse } from './types/auth-tokens-response.type';
import { ValidateTokenResponse } from './types/validate-token-response.type';
import { LogoutResponse } from './types/logout-response.type';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly redisAuthRepo: RedisAuthRepository,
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

  private signAccessToken(payload: TAccessPayload) {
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

  private async getProfileIdByUserId(userId: string) {
    const profile = await this.prisma.profile.findFirst({
      where: { userId },
      select: { id: true },
    });
    if (!profile) throw new UnauthorizedException('Profile not found');
    return profile.id;
  }

  private async issueSession(userId: string) {
    const refreshTokenId = randomUUID();
    const ttlSeconds = this.refreshTtlDays() * 24 * 60 * 60;

    await this.redisAuthRepo.storeRefreshTokenId(
      userId,
      refreshTokenId,
      ttlSeconds
    );

    return { refreshTokenId };
  }

  async login(dto: LoginDto): Promise<AuthTokensResponse> {
    const account = await this.getAccountByEmail(dto.email);
    if (!account) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, account.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const profileId = await this.getProfileIdByUserId(account.userId);

    const accessToken = this.signAccessToken({
      sub: account.userId,
      profileId,
    });
    const { refreshTokenId } = await this.issueSession(account.userId);

    return { accessToken, refreshTokenId };
  }

  async validate(accessToken: string): Promise<ValidateTokenResponse> {
    try {
      const payload = this.jwt.verify<TAccessPayload>(accessToken, {
        secret: this.accessSecret(),
      });

      return { valid: true, userId: payload.sub, profileId: payload.profileId };
    } catch (error: unknown) {
      this.logger.warn(
        `Access token validation failed: ${
          error instanceof Error ? error.message : 'Unknown error'
        }`
      );

      throw new UnauthorizedException('Invalid access token');
    }
  }

  async refresh(refreshTokenId: string): Promise<AuthTokensResponse> {
    const session = await this.redisAuthRepo.findSessionByTokenId(
      refreshTokenId
    );
    if (!session) throw new UnauthorizedException('Invalid refresh token');

    const profileId = await this.getProfileIdByUserId(session.userId);
    const accessToken = this.signAccessToken({
      sub: session.userId,
      profileId,
    });

    // rotation: usuwanie starego refresh token
    await this.redisAuthRepo.deleteSessionByTokenId(refreshTokenId);

    // nowa sesja w Redis
    const { refreshTokenId: newId } = await this.issueSession(session.userId);

    return { accessToken, refreshTokenId: newId };
  }

  async logout(refreshTokenId: string): Promise<LogoutResponse> {
    await this.redisAuthRepo.deleteSessionByTokenId(refreshTokenId);
    return { ok: true };
  }

  async register(dto: RegisterDto): Promise<AuthTokensResponse> {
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
    } catch (error: unknown) {
      this.logger.error(
        `Register failed for email=${dto.email}`,
        error instanceof Error ? error.stack : undefined
      );

      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Provided data is already in use');
      }

      throw error;
    }
  }
  private async findOrCreateGoogleAccount(google: GoogleUser) {
    // 1) If google account already exists -> we take userId
    const existing = await this.prisma.account.findFirst({
      where: { provider: 'google', providerId: google.providerId },
      select: { userId: true },
    });

    if (existing) return { userId: existing.userId };

    // 2) If account doesn't exist, create new user + account + profile (minimum)
    const userId = randomUUID();
    const now = new Date();

    const profileId = await this.prisma.$transaction(async (tx) => {
      await tx.user.create({
        data: {
          id: userId,
          role: 'User',
          disabled: false,
          createdAt: now,
          updatedAt: now,
          createdById: null,
          updatedById: null,
        },
        select: { id: true },
      });

      await tx.account.create({
        data: {
          id: randomUUID(),
          userId,
          email: google.email,
          passwordHash: '', // unused for google
          provider: 'google',
          providerId: google.providerId,
          lastLoginAt: now,
          createdAt: now,
          updatedAt: now,
          createdById: userId,
          updatedById: null,
        },
        select: { id: true },
      });

      // username has to be unique – add secure fallback
      const usernameBase =
        google.email
          .split('@')[0]
          ?.replace(/[^a-zA-Z0-9_]/g, '')
          .slice(0, 20) || 'user';

      const profile = await tx.profile.create({
        data: {
          id: randomUUID(),
          userId,
          username: `${usernameBase}_${userId.slice(0, 6)}`,
          displayName: google.displayName,
          birthday: new Date('2000-01-01'), // if birthday is required in schema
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

    return { userId, profileId };
  }
  async googleLogin(google: GoogleUser): Promise<AuthTokensResponse> {
    const { userId, profileId } = await this.findOrCreateGoogleAccount(google);

    const finalProfileId =
      profileId ?? (await this.getProfileIdByUserId(userId));

    const accessToken = this.signAccessToken({
      sub: userId,
      profileId: finalProfileId,
    });
    const { refreshTokenId } = await this.issueSession(userId);

    return { accessToken, refreshTokenId };
  }
}
