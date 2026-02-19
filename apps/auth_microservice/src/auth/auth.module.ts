import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { DbModule, PrismaService } from '@org/db';
import { RedisModule } from './redis/redis.module';

@Module({
  imports: [JwtModule.register({}), DbModule, RedisModule],
  controllers: [AuthController],
  providers: [AuthService, PrismaService],
})
export class AuthModule {}
