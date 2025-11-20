import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InfoModule } from './info/info.module';
import { ArticleController } from './controller/article.controller';
import { FactureController } from './controller/facture.controller';

@Module({
  imports: [InfoModule],
  controllers: [AppController, ArticleController, FactureController],
  providers: [AppService],
})
export class AppModule {}
