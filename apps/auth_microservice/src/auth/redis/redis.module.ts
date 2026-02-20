import { Module } from '@nestjs/common';
import Redis from 'ioredis';
import { RedisAuthRepository } from './redis-auth.repository';
import { REDIS_CLIENT } from './redis.constants';

@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        const url = process.env.REDIS_URL ?? 'redis://localhost:6379';
        return new Redis(url, {
          maxRetriesPerRequest: 3,
          enableReadyCheck: true,
        });
      },
    },
    RedisAuthRepository,
  ],
  exports: [REDIS_CLIENT, RedisAuthRepository],
})
export class RedisModule {}
