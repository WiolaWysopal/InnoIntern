import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from '@org/db';
import { HealthService } from '../health/health.service';
import { HealthController } from '../health/health.controller';
import { AuthController } from '../auth/auth.controller';
import { AuthService } from '../auth/auth.service';
import { UsersController } from '../users/users.controller';
import { UsersService } from '../users/users.service';

@Module({
  imports: [DbModule],
  controllers: [AppController, HealthController, AuthController, UsersController],
  providers: [AppService, HealthService, AuthService, UsersService],
})
export class AppModule {}
