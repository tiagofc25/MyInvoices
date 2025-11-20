import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InfoModule } from './module/info.module';
import { InvoiceModule } from './module/invoice.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ArticleController } from './controller/article.controller';

@Module({
  imports: [
    InfoModule,
    InvoiceModule,
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: () => ({
        type: 'mariadb',
        host: '127.0.0.1',
        port: 3309,
        username: 'root',
        password: 'rootpassword',
        database: 'my_invoice',
        entities: [],
        synchronize: false,
      }),
    }),
  ],
  controllers: [AppController, ArticleController],
  providers: [AppService],
})
export class AppModule {}
