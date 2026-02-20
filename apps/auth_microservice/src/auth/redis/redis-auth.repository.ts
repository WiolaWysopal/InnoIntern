import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

type Session = {
  userId: string;
  refreshTokenId: string;
};

@Injectable()
export class RedisAuthRepository {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private blacklistKey(tokenId: string) {
    return `auth:blacklist:${tokenId}`;
  }

  private sessionKey(refreshTokenId: string) {
    return `auth:session:${refreshTokenId}`;
  }

  async isTokenBlacklisted(tokenId: string): Promise<boolean> {
    const exists = await this.redis.exists(this.blacklistKey(tokenId));
    return exists === 1;
  }

  async blacklistToken(
    tokenId: string,
    expiresInSeconds: number
  ): Promise<void> {
    // value nie ma znaczenia, klucz + TTL robi robotę
    await this.redis.set(
      this.blacklistKey(tokenId),
      '1',
      'EX',
      expiresInSeconds
    );
  }

  async storeRefreshTokenId(
    userId: string,
    refreshTokenId: string,
    ttlSeconds: number
  ): Promise<void> {
    const session: Session = { userId, refreshTokenId };
    await this.redis.set(
      this.sessionKey(refreshTokenId),
      JSON.stringify(session),
      'EX',
      ttlSeconds
    );
  }

  async findSessionByTokenId(refreshTokenId: string): Promise<Session | null> {
    const raw = await this.redis.get(this.sessionKey(refreshTokenId));
    if (!raw) return null;
    try {
      return JSON.parse(raw) as Session;
    } catch {
      return null;
    }
  }

  async deleteSessionByTokenId(refreshTokenId: string): Promise<void> {
    await this.redis.del(this.sessionKey(refreshTokenId));
  }
}
