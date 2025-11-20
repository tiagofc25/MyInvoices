import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateFactureDto } from 'src/dto/facture.dto';

@ApiTags('factures')
@Controller('factures')
export class FactureController {

  @Post()
  create(@Body() createFactureDto: CreateFactureDto) {
    return {
      message: `Facture créée pour ${createFactureDto.clientName}`,
      data: createFactureDto,
    };
  }
}
