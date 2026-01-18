import { NestFactory } from '@nestjs/core';
import { ValidationPipe, VersioningType } from '@nestjs/common';
import { AppModule } from './app.module';
import helmet from 'helmet';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // 🛡️ Security: Secure HTTP headers with helmet
  app.use(helmet());

  // 🌐 Security: Enable and configure CORS
  app.enableCors({
    origin: process.env.ALLOWED_ORIGINS?.split(',') || 'http://localhost:3000',
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
    credentials: true,
  });

  // 🏗️ Versioning: Global URI versioning (e.g., /v1/user)
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });

  // 💎 Validation: Global validation pipe with whitelist/transform
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Remove non-whitelisted attributes from DTOs
      forbidNonWhitelisted: true, // Throw error if non-whitelisted attributes are present
      transform: true, // Transform plain objects to DTO instances
      disableErrorMessages: process.env.NODE_ENV === 'production', // Security: Hide detailed errors in production
    }),
  );

  const port = process.env.PORT ?? 3000;

  await app.listen(port);
  console.log(`🚀 Server is running at http://localhost:${port}`);
  console.log(`📡 Versioning: enabled (v1 by default)`);
  console.log(`🛡️ Security: Helmet and ValidationPipe active`);
}
bootstrap();
