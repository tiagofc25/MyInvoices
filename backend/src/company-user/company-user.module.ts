import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyUserService } from './company-user.service';
import { CompanyUserController } from './company-user.controller';
import { CompanyUser } from './entities/company-user.entity';
import { Company } from 'src/company/entities/company.entity';
import { User } from 'src/users/users.entity';
import { UsersModule } from 'src/users/users.module';
import { MailModule } from 'src/mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([CompanyUser, Company, User]),
    UsersModule,
    MailModule,
  ],
  controllers: [CompanyUserController],
  providers: [CompanyUserService],
  exports: [CompanyUserService],
})
export class CompanyUserModule {}

