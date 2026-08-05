import { Inject, Injectable } from '@nestjs/common';
import Redis from 'ioredis';

import { REDIS_CLIENT } from '../../redis/redis.constants';

@Injectable()
export class PostsCacheRepository {
  constructor(@Inject(REDIS_CLIENT) private readonly redis: Redis) {}

  private feedKey(profileId: string, page: number, limit: number) {
    return `posts:feed:${profileId}:${page}:${limit}`;
  }

  private searchKey(
    profileId: string,
    query: string,
    page: number,
    limit: number
  ) {
    return `posts:search:${profileId}:${query}:${page}:${limit}`;
  }

  async getFeed(profileId: string, page: number, limit: number) {
    const raw = await this.redis.get(this.feedKey(profileId, page, limit));

    return raw ? JSON.parse(raw) : null;
  }

  async setFeed(
    profileId: string,
    page: number,
    limit: number,
    value: unknown
  ) {
    await this.redis.set(
      this.feedKey(profileId, page, limit),
      JSON.stringify(value),
      'EX',
      30
    );
  }

  async getSearch(
    profileId: string,
    query: string,
    page: number,
    limit: number
  ) {
    const raw = await this.redis.get(
      this.searchKey(profileId, query, page, limit)
    );

    return raw ? JSON.parse(raw) : null;
  }

  async setSearch(
    profileId: string,
    query: string,
    page: number,
    limit: number,
    value: unknown
  ) {
    await this.redis.set(
      this.searchKey(profileId, query, page, limit),
      JSON.stringify(value),
      'EX',
      30
    );
  }

  async clearProfileCache(profileId: string) {
    const keys = await this.redis.keys(`posts:*:${profileId}:*`);

    if (keys.length) {
      await this.redis.del(...keys);
    }
  }
}
