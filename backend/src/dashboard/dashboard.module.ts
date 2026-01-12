import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { Invoice } from 'src/invoice/entities/invoice.entity';
import { Client } from 'src/client/entities/client.entity';
import { CompanyUser } from 'src/company-user/entities/company-user.entity';
import { Article } from 'src/article/entities/article.entity';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Invoice, Client, CompanyUser, Article]),
    AuthModule,
  ],
  controllers: [DashboardController],
  providers: [DashboardService],
  exports: [DashboardService],
})
export class DashboardModule {}

