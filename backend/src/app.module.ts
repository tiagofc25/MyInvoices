import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InfoModule } from './module/info.module';
import { InvoiceModule } from './module/invoice.module';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArticleController } from './controller/article.controller';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { config } from './config/config';
import { ConfigModule } from '@nestjs/config';
import { ConfigService } from '@nestjs/config';
import { User } from './users/users.entity';
import { Company } from './Company/Company.entity';
import { UserRole } from './UserRoles/UserRoles.entity';
import { Profile } from './Profile/Profile.entity';
import { Attachment } from './Attachment/Attachment.entity';
import { Invoice } from './Invoice/Invoice.entity';
import { InvoiceArticle } from './InvoiceArticle/InvoiceArticle.entity';
import { InvoiceSequence } from './InvoiceSequence/InvoiceSequence.entity';
import { PaymentMethod } from './PaymentMethod/PaymentMethod.entity';
import { Article } from './Article/Article.entity';
import { Client } from './Client/Client.entity';
import { Permission } from './Permission/Permission.entitty';


@Module({
  imports: [
    InfoModule,
    InvoiceModule,
    ConfigModule.forRoot({
      isGlobal: true,
      load: [config],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        type: 'mariadb',
        host: configService.get<string>('db_host'),
        port: configService.get<number>('db_port'),
        username: configService.get<string>('db_user'),
        password: configService.get<string>('db_password'),
        database: configService.get<string>('db_name'),
        entities: [User, Company, UserRole, Profile, Attachment, Invoice, InvoiceArticle, InvoiceSequence, PaymentMethod, Article, Client, Permission],
        synchronize: true,
        autoLoadEntities: true,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
  ],
  controllers: [AppController, ArticleController],
  providers: [AppService],
})
export class AppModule {}
