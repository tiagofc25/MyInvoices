import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty, IsOptional, Min, Max } from 'class-validator';

export class CreateArticleDto {
  @ApiProperty({
    example: 1,
    description: "L'ID de la compagnie",
  })
  @IsNotEmpty()
  @IsNumber()
  company_id: number;

  @ApiProperty({
    example: 'Développement web',
    description: "Le nom de l'article/produit",
  })
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiPropertyOptional({
    example: 'Service de développement web personnalisé',
    description: "La description de l'article",
  })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    example: 500.00,
    description: "Le prix unitaire HT par défaut",
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  default_unit_price_ht?: number;

  @ApiPropertyOptional({
    example: 20,
    description: "Le taux de TVA par défaut",
  })
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  default_tva_rate?: number;

  @ApiPropertyOptional({
    example: 'hour',
    description: "L'unité de mesure (hour, day, unit, month, etc.)",
  })
  @IsOptional()
  @IsString()
  unit?: string;
}
