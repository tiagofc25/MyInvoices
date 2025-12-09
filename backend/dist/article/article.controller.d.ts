import { CreateArticleDto } from './dto/create-article.dto';
export declare class ArticleController {
    create(createArticleDto: CreateArticleDto): {
        message: string;
        data: CreateArticleDto;
    };
}
