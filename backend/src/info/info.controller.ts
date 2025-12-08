import { Controller, Get } from '@nestjs/common';
import { InfoService } from './info.service';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';

@ApiTags('info')
@Controller('info')
export class InfoController {
  constructor(private readonly infoService: InfoService) {}

  @Get()
  @ApiOperation({ summary: 'Get info message' })
  @ApiResponse({ status: 200, description: 'Success' })
  getInfo(): string {
    return this.infoService.getInfo();
  }
}
