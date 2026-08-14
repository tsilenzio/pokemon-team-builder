import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from './modules/app/app.module.js';

async function bootstrap() {
  process.on('uncaughtException', (error) => {
    console.error(error);
    // a bare exit() is exit 0, which reports a crash as success to Kubernetes
    process.exit(1);
  });

  const app = await NestFactory.create(AppModule);
  // resolves each @Body DTO through design:paramtypes, which the build emits
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    })
  );
  const globalPrefix = 'api';
  app.setGlobalPrefix(globalPrefix);
  const port = process.env['PORT'] ? parseInt(process.env['PORT'], 10) : 3000;
  await app.listen(port);
  Logger.log(
    `🚀 Application is running on: http://localhost:${port}/${globalPrefix}`
  );
}

bootstrap();
