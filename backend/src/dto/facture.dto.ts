import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsEmail, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateFactureDto {
  @ApiProperty({ example: 'Jean Dupont', description: 'Nom du client' })
  @IsNotEmpty()
  @IsString()
  clientName: string;

  @ApiProperty({ example: 'jean.dupont@example.com', description: 'Email du client' })
  @IsNotEmpty()
  @IsEmail()
  clientEmail: string;

  @ApiProperty({ example: 1500, description: 'Montant de la facture' })
  @IsNotEmpty()
  @IsNumber()
  amount: number;
}
