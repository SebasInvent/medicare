import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { AuditInterceptor } from './common/interceptors/audit.interceptor';
import { PrismaService } from './prisma/prisma.service';
import { ValidationPipe } from '@nestjs/common';
import { json, urlencoded } from 'express';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn', 'log'],
  });

  // CORS configuración para producción
  const corsOrigins = process.env.CORS_ORIGINS || 'http://localhost:3000';
  
  // Aumentar límite de body para imágenes base64 de biometría
  app.use(json({ limit: '50mb' }));
  app.use(urlencoded({ extended: true, limit: '50mb' }));

  const isProduction = process.env.NODE_ENV === 'production';
  app.enableCors({
    origin: isProduction 
      ? corsOrigins.split(',').map(o => o.trim())
      : true,
    methods: 'GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS',
    allowedHeaders: 'Content-Type, Accept, Authorization',
    credentials: true,
  });
  
  console.log(`🔒 CORS enabled (${isProduction ? 'production' : 'development'})`);

  app.useGlobalPipes(new ValidationPipe({ whitelist: true }));

  // Solo usar interceptor de auditoría si Prisma está disponible
  try {
    const prismaService = app.get(PrismaService);
    await prismaService.$connect();
    app.useGlobalInterceptors(new AuditInterceptor(prismaService));
    console.log('✅ Base de datos conectada');
  } catch (e) {
    console.warn('⚠️ Base de datos no disponible - continuando sin auditoría');
  }

  // Health check endpoint
  app.getHttpAdapter().get('/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  const port = process.env.PORT || 3001;
  await app.listen(port, '0.0.0.0');
  console.log(`🚀 SASSC Backend running on port ${port}`);
}
bootstrap();
