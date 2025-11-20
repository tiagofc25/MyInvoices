import { Module } from '@nestjs/common';
import { InfoController } from '../controller/info.controller';
import { InfoService } from '../service/info.service';

@Module({
  controllers: [InfoController],
  providers: [InfoService],
})
export class InfoModule {}
