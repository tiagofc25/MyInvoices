import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNumber, IsNotEmpty } from 'class-validator';

export class CreateArticleDto {
  @ApiProperty({
    example: 'Chaise en bois',
    description: "Le titre de l'article",
  })
  @IsNotEmpty()
  @IsString()
  title: string;

  @ApiProperty({ example: 49.99, description: "Le prix de l'article" })
  @IsNotEmpty()
  @IsNumber()
  price: number;
}
