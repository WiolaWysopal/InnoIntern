/**
 * This is not a production server yet!
 * This is only a minimal backend to get started.
 */

import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { SwaggerModule } from '@nestjs/swagger';
import { DocumentBuilder } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // Validation (PR 2.3)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // usuwa nieznane pola z body
      forbidNonWhitelisted: true, // opcjonalnie: rzuca błąd na nieznane pola
      transform: true, // konwertuje typy (np. query string -> number)
    })
  );

  //
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Swagger
  const config = new DocumentBuilder()
    .setTitle('Core Microservice API')
    .setDescription('API Gateway (Core Microservice)')
    .setVersion('1.0')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);

  // const globalPrefix = 'api';
  // app.setGlobalPrefix(globalPrefix);
  const port = process.env.PORT || 3000;
  await app.listen(port);

  // Sprawdzamy, czy jest PUBLIC_PORT (Docker)
  const publicPort = process.env.PUBLIC_PORT || port;

  Logger.log(
    `🚀 CORE_MICROSERVICE: Application is running on: http://localhost:${publicPort}`
  );
}

bootstrap();
