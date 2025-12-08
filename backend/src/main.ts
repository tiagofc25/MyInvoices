import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConsoleLogger, ValidationPipe } from '@nestjs/common';
import { requestLogMiddleware } from './utils/requestLog.middleware';
import cookieParser from 'cookie-parser';

async function bootstrap() {
 const app = await NestFactory.create(AppModule, {
    logger: new ConsoleLogger({
      prefix: 'MyInvoice-backend',
      json: (process.env.NODE_ENV === 'production'),//juste poru dire que si on est en prod ça met en json sinon ça l'affiche en text brut si dev
    }),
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
  
  const port = 3000;
  await app.listen(port);
}
bootstrap();
