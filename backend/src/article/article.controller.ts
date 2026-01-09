import { Controller, Post, Body, Get, Param, Patch, Delete } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiNotFoundResponse,
  ApiCreatedResponse,
} from '@nestjs/swagger';
import { ArticleService } from './article.service';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { Article } from './entities/article.entity';

@ApiTags('Article')
@Controller('article')
export class ArticleController {
  constructor(private readonly articleService: ArticleService) {}

  @Post()
  @ApiOperation({ summary: 'Créer un nouvel article' })
  @ApiCreatedResponse({ type: Article, description: 'Article créé avec succès' })
  create(@Body() createArticleDto: CreateArticleDto): Promise<Article> {
    return this.articleService.create(createArticleDto);
  }

  @Get()
  @ApiOperation({ summary: 'Get tous les articles' })
  @ApiOkResponse({ type: Article, isArray: true })
  findAll(): Promise<Article[]> {
    return this.articleService.findAll();
  }

  @Get('company/:companyId')
  @ApiOperation({ summary: 'Get tous les articles d\'une compagnie' })
  @ApiOkResponse({ type: Article, isArray: true })
  findByCompanyId(@Param('companyId') companyId: string): Promise<Article[]> {
    return this.articleService.findByCompanyId(+companyId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get un article via son identifiant' })
  @ApiOkResponse({ type: Article })
  @ApiNotFoundResponse({ description: 'Article non trouvé' })
  findOne(@Param('id') id: string): Promise<Article> {
    return this.articleService.findOne(+id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Mettre à jour un article' })
  @ApiOkResponse({ type: Article })
  @ApiNotFoundResponse({ description: 'Article non trouvé' })
  update(@Param('id') id: string, @Body() updateArticleDto: UpdateArticleDto): Promise<Article> {
    return this.articleService.update(+id, updateArticleDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Supprimer un article (soft delete)' })
  @ApiOkResponse({ description: 'Article supprimé avec succès' })
  @ApiNotFoundResponse({ description: 'Article non trouvé' })
  remove(@Param('id') id: string): Promise<void> {
    return this.articleService.remove(+id);
  }
}
