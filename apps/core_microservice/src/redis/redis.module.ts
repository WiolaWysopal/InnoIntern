import { Logger, Module } from '@nestjs/common';
import Redis from 'ioredis';
import { REDIS_CLIENT } from './redis.constants';

@Module({
  providers: [
    {
      provide: REDIS_CLIENT,
      useFactory: () => {
        const url = process.env.REDIS_URL ?? 'redis://localhost:6379';

        const client = new Redis(url, {
          maxRetriesPerRequest: 3,
          enableReadyCheck: true,
        });

        client.on('ready', () => {
          Logger.log('[REDIS] ready');
        });

        client.on('error', (err) => {
          Logger.error('[REDIS] error', err);
        });

        return client;
      },
    },
  ],
  exports: [REDIS_CLIENT],
})
export class RedisModule {}
