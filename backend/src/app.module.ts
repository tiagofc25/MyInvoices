import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { config } from './config/config';
import { ConfigModule } from '@nestjs/config';
import { ConfigService } from '@nestjs/config';
import { User } from './users/users.entity';
import { Company } from './company/entities/company.entity';
import { UserRole } from './user-roles/entities/user-role.entity';
import { Profile } from './profile/entities/profile.entity';
import { Attachment } from './attachment/entities/attachment.entity';
import { Invoice } from './invoice/entities/invoice.entity';
import { InvoiceArticle } from './invoice-article/entities/invoice-article.entity';
import { InvoiceSequence } from './invoice-sequence/entities/invoice-sequence.entity';
import { PaymentMethod } from './payment-method/entities/payment-method.entity';
import { Article } from './article/entities/article.entity';
import { Client } from './client/entities/client.entity';
import { Permission } from './permission/entities/permission.entity';
import { CompanyUser } from './company-user/entities/company-user.entity';
import { ArticleModule } from './article/article.module';
import { CompanyModule } from './company/company.module';
import { AttachmentModule } from './attachment/attachment.module';
import { ClientModule } from './client/client.module';
import { InvoiceModule } from './invoice/invoice.module';
import { InvoiceArticleModule } from './invoice-article/invoice-article.module';
import { InvoiceSequenceModule } from './invoice-sequence/invoice-sequence.module';
import { PaymentModule } from './payment/payment.module';
import { PaymentMethodModule } from './payment-method/payment-method.module';
import { PaymentStatusModule } from './payment-status/payment-status.module';
import { PermissionModule } from './permission/permission.module';
import { ProfileModule } from './profile/profile.module';
import { UserRolesModule } from './user-roles/user-roles.module';
import { InfoModule } from './info/info.module';
import { OnboardingModule } from './onboarding/onboarding.module';
import { CompanyUserModule } from './company-user/company-user.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { MailModule } from './mail/mail.module';
import { S3Module } from './s3/s3.module';

@Module({
  imports: [
    InfoModule,
    InvoiceModule,
    DashboardModule,
    S3Module,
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
        entities: [
          User,
          Company,
          CompanyUser,
          UserRole,
          Profile,
          Attachment,
          Invoice,
          InvoiceArticle,
          InvoiceSequence,
          PaymentMethod,
          Article,
          Client,
          Permission,
        ],
        // synchronize: true,
        synchronize: process.env.NODE_ENV === 'development',
        autoLoadEntities: true,
      }),
      inject: [ConfigService],
    }),
    AuthModule,
    UsersModule,
    ArticleModule,
    CompanyModule,
    AttachmentModule,
    ClientModule,
    InvoiceArticleModule,
    InvoiceSequenceModule,
    PaymentModule,
    PaymentMethodModule,
    PaymentStatusModule,
    PermissionModule,
    ProfileModule,
    UserRolesModule,
    OnboardingModule,
    CompanyUserModule,
    MailModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
