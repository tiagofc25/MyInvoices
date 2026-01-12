import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateArticleDto } from './dto/create-article.dto';
import { UpdateArticleDto } from './dto/update-article.dto';
import { Article } from './entities/article.entity';

@Injectable()
export class ArticleService {
  constructor(
    @InjectRepository(Article)
    private readonly articleRepository: Repository<Article>,
  ) {}

  async create(createArticleDto: CreateArticleDto): Promise<Article> {
    try {
      const article = this.articleRepository.create({
        ...createArticleDto,
        is_active: true,
      });
      return await this.articleRepository.save(article);
    } catch (error) {
      throw new Error(`Erreur lors de la création de l'article: ${error.message}`);
    }
  }

  async findAll(): Promise<Article[]> {
    try {
      return await this.articleRepository.find({
        relations: [],
      });
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des articles: ${error.message}`);
    }
  }

  async findByCompanyId(companyId: number): Promise<Article[]> {
    try {
      return await this.articleRepository.find({
        where: { company_id: companyId, is_active: true },
        order: { created_at: 'DESC' },
      });
    } catch (error) {
      throw new Error(`Erreur lors de la récupération des articles de la compagnie: ${error.message}`);
    }
  }

  async findOne(id: number): Promise<Article> {
    try {
      const article = await this.articleRepository.findOne({ 
        where: { id },
        relations: [],
      });

      if (!article) {
        throw new NotFoundException(`Article avec l'id ${id} introuvable`);
      }

      return article;
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Erreur lors de la récupération de l'article: ${error.message}`);
    }
  }

  async update(id: number, updateArticleDto: UpdateArticleDto): Promise<Article> {
    try {
      const article = await this.findOne(id);
      Object.assign(article, updateArticleDto);
      return await this.articleRepository.save(article);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Erreur lors de la mise à jour de l'article: ${error.message}`);
    }
  }

  async remove(id: number): Promise<void> {
    try {
      const article = await this.findOne(id);
      // Soft delete - on désactive l'article au lieu de le supprimer
      article.is_active = false;
      await this.articleRepository.save(article);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new Error(`Erreur lors de la suppression de l'article: ${error.message}`);
    }
  }
}
