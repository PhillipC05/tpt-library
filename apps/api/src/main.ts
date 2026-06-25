import 'reflect-metadata';

import { Controller, Get, Module } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module.js';

@Controller()
class HealthController {
  @Get('health')
  health(): { status: string; service: string; timestamp: string } {
    return {
      status: 'ok',
      service: 'tpt-api',
      timestamp: new Date().toISOString()
    };
  }
}

@Module({
  imports: [AppModule],
  controllers: [HealthController]
})
class RootModule {}

async function bootstrap(): Promise<void> {
  const jwtSecret = process.env.JWT_SECRET;
  const knownPlaceholders = ['super-secret-change-in-production', 'replace-with-a-long-random-secret'];
  if (process.env.NODE_ENV === 'production' && (!jwtSecret || knownPlaceholders.includes(jwtSecret))) {
    throw new Error(
      'JWT_SECRET must be set to a cryptographically strong secret in production.\n' +
      'Generate one with: node -e "console.log(require(\'crypto\').randomBytes(64).toString(\'hex\'))"'
    );
  }
  if (!jwtSecret || knownPlaceholders.includes(jwtSecret)) {
    console.warn('[tpt-api] WARNING: JWT_SECRET is using a placeholder. Set it to a strong random value before deploying to production.');
  }

  const app = await NestFactory.create(RootModule);
  const port = Number(process.env.PORT ?? 3002);
  const host = process.env.HOST ?? '0.0.0.0';

  const corsOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN.split(',').map((o) => o.trim())
    : ['http://localhost:3000', 'http://localhost:3001'];

  app.setGlobalPrefix('api');
  app.enableCors({ origin: corsOrigins, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true }
    })
  );

  const config = new DocumentBuilder()
    .setTitle('TPT Library API')
    .setDescription('OpenAPI surface for the TPT Library platform.')
    .setVersion('0.1.0')
    .addServer('/api')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, config);

  SwaggerModule.setup('docs', app, document);
  SwaggerModule.setup('api-docs', app, document);

  await app.listen(port, host);
}

void bootstrap();
