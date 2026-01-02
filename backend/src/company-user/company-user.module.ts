import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CompanyUserService } from './company-user.service';
import { CompanyUserController } from './company-user.controller';
import { CompanyUser } from './entities/company-user.entity';
import { Company } from 'src/company/entities/company.entity';

@Module({
  imports: [TypeOrmModule.forFeature([CompanyUser, Company])],
  controllers: [CompanyUserController],
  providers: [CompanyUserService],
  exports: [CompanyUserService],
})
export class CompanyUserModule {}

