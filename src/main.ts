import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './http-exception/http-exception.filter';
import { TransformInterceptor } from './transform/transform.interceptor';
import { existsSync, mkdirSync } from 'fs';
import express from 'express'
import { ExpressAdapter } from '@nestjs/platform-express';

async function bootstrap() {
  const expressInstance = express()
  const app = await NestFactory.create(AppModule,new ExpressAdapter(expressInstance));


  const uploadDir = './uploads/avatar'
  const uploadDirBg = './uploads/background'
  if (!existsSync(uploadDir)) {
    mkdirSync(uploadDir, { recursive: true })
  }
  if (!existsSync(uploadDirBg)) {
    mkdirSync(uploadDirBg, { recursive: true })
  }
  
  app.use('/avatar',express.static(uploadDir))
  app.use('/background',express.static(uploadDirBg))

  app.use(express.json())
  app.setGlobalPrefix('api')
  app.useGlobalInterceptors(new TransformInterceptor())
  app.useGlobalFilters(new HttpExceptionFilter())
  app.enableCors()

  await app.listen(process.env.PORT ?? 8080,'127.0.0.1');
}
bootstrap();
