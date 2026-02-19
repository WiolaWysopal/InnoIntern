import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app/app.module';
import { ValidationPipe } from '@nestjs/common';
import { SwaggerModule } from '@nestjs/swagger';
import { DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.use(helmet());

  app.enableCors({
    origin: process.env.CORS_ORIGIN?.split(',') ?? true,
    credentials: true, // to dla refresh token trzymanego w cookies
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
    })
  );

  const config = new DocumentBuilder()
    .setTitle('Auth Microservice (internal)')
    .setDescription('Internal endpoints: /internal/auth/*')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'access-token'
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger', app, document);

  const port = process.env.PORT || 3002;
  await app.listen(port, '0.0.0.0');

  // Sprawdzamy, czy jest PUBLIC_PORT (Docker)
  const publicPort = process.env.PUBLIC_PORT || port;

  Logger.log(
    `🚀 AUTH_MICROSERVICE: Application is running on: http://localhost:${publicPort}`
  );
}

bootstrap();
