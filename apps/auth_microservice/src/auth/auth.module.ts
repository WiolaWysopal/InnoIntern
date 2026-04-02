import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { DbModule, PrismaService } from '@org/db';
import { RedisModule } from './redis/redis.module';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from './jwt.strategy';
import type { StringValue } from 'ms';
import { GoogleStrategy } from './google.strategy';
import { GoogleAuthGuard } from './guards/google-auth.guard';

const accessExpiresIn =
  (process.env.JWT_ACCESS_EXPIRES_IN as StringValue | undefined) ?? '15m';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_ACCESS_SECRET!,
      signOptions: { expiresIn: accessExpiresIn },
    }),
    DbModule,
    RedisModule,
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    PrismaService,
    JwtStrategy,
    GoogleStrategy,
    GoogleAuthGuard,
  ],
})
export class AuthModule {}
