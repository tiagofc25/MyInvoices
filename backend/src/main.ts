import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConsoleLogger, ValidationPipe } from '@nestjs/common';
import { requestLogMiddleware } from './utils/requestLog.middleware';
import cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';
import { ValidationExceptionFilter } from './filters/validation-exception.filter';

async function bootstrap() {
 const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({
      prefix: 'MyInvoice-backend',
      json: (process.env.NODE_ENV === 'production'),
    }),
  });

  const configService = app.get(ConfigService);
  const clientUrl = configService.get<string>('client_url');

   app.enableCors({
    origin: clientUrl || false,
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  app.use(cookieParser());
  app.use(requestLogMiddleware());


  const config = new DocumentBuilder()
    .setTitle('My Invoice API')
    .setDescription('API documentation')
    .setVersion('1.0')
    .build();

    const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  app.useGlobalPipes(new ValidationPipe({
    whitelist: true,
    forbidNonWhitelisted: true,
    transform: true,
  }));

  // Enregistrer le filtre d'exception global pour les erreurs de validation
  app.useGlobalFilters(new ValidationExceptionFilter());
  
  const port = 3000;
  await app.listen(port);
}
bootstrap();
