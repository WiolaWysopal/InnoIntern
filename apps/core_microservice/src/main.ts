import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { SwaggerModule } from '@nestjs/swagger';
import { DocumentBuilder } from '@nestjs/swagger';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';
import helmet from 'helmet';

import type { Request, Response, NextFunction } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(helmet());
  app.useGlobalFilters(new HttpExceptionFilter());

  app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
      const ms = Date.now() - start;
      Logger.log(`${req.method} ${req.originalUrl} ${res.statusCode} +${ms}ms`);
    });
    next();
  });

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
    .addBearerAuth(
      {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste JWT token here',
      },
      'access-token'
    )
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
