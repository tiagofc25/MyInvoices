import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { CreateArticleDto } from './dto/create-article.dto';

@ApiTags('Articles')
@Controller('articles')
export class ArticleController {
  @Post()
  create(@Body() createArticleDto: CreateArticleDto) {
    return {
      message: `Article créé avec titre ${createArticleDto.title}`,
      data: createArticleDto,
    };
  }
}
