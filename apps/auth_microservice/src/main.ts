/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  const port = process.env.PORT || 3000;
  await app.listen(port, '0.0.0.0');

  // Sprawdzamy, czy jest PUBLIC_PORT (Docker)
  const publicPort = process.env.PUBLIC_PORT || port;

  Logger.log(
    `🚀 AUTH_MICROSERVICE: Application is running on: http://localhost:${publicPort}/${globalPrefix}`
  );
}

bootstrap();
