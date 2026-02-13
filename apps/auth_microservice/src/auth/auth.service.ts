import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '@org/db';
import { randomUUID } from 'crypto';
import * as bcrypt from 'bcryptjs';
import { LoginDto } from './dto/login.dto';

import type { StringValue } from 'ms';

type AccessPayload = {
  sub: string;       // userId
  profileId: string; // profileId
};

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  private accessSecret() {
    const v = process.env.JWT_ACCESS_SECRET;
    if (!v) throw new Error('Missing JWT_ACCESS_SECRET');
    return v;
  }

  private accessExpiresIn(): StringValue {
  return (process.env.JWT_ACCESS_EXPIRES_IN ?? '15m') as StringValue;
}

  private refreshTtlDays() {
    return Number(process.env.REFRESH_TOKEN_TTL_DAYS ?? '30');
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

  async login(dto: LoginDto) {
    const account = await this.getAccountByEmail(dto.email);
    if (!account) throw new UnauthorizedException('Invalid credentials');

    const ok = await bcrypt.compare(dto.password, account.passwordHash);
    if (!ok) throw new UnauthorizedException('Invalid credentials');

    const profileId = await this.getSomeProfileId(account.userId);

    const accessToken = this.signAccessToken({ sub: account.userId, profileId });

    const refreshTokenId = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.refreshTtlDays() * 24 * 60 * 60 * 1000);

    await this.prisma.session.create({
      data: {
        id: refreshTokenId,
        userId: account.userId,
        createdAt: now,
        expiresAt,
        revokedAt: null,
      },
    });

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
    const session = await this.prisma.session.findUnique({ where: { id: refreshTokenId } });
    if (!session) throw new UnauthorizedException('Invalid refresh token');
    if (session.revokedAt) throw new UnauthorizedException('Refresh token revoked');
    if (session.expiresAt.getTime() < Date.now()) throw new UnauthorizedException('Refresh token expired');

    const profileId = await this.getSomeProfileId(session.userId);

    const accessToken = this.signAccessToken({ sub: session.userId, profileId });

    // rotation
    await this.prisma.session.update({
      where: { id: refreshTokenId },
      data: { revokedAt: new Date() },
    });

    const newId = randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + this.refreshTtlDays() * 24 * 60 * 60 * 1000);

    await this.prisma.session.create({
      data: {
        id: newId,
        userId: session.userId,
        createdAt: now,
        expiresAt,
        revokedAt: null,
      },
    });

    return { accessToken, refreshTokenId: newId };
  }

  async logout(refreshTokenId: string) {
    const session = await this.prisma.session.findUnique({ where: { id: refreshTokenId } });
    if (!session) return { ok: true };

    await this.prisma.session.update({
      where: { id: refreshTokenId },
      data: { revokedAt: new Date() },
    });

    return { ok: true };
  }
}
