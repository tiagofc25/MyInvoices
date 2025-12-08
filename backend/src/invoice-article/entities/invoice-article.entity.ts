import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Invoice } from 'src/invoice/entities/invoice.entity';
import { Article } from 'src/article/entities/article.entity';

@Entity('invoice_articles')
export class InvoiceArticle {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  invoice_id: number;

  @Column({ type: 'int' })
  article_id: number;

  @Column({ type: 'decimal' })
  quantity: number;

  // Relations
  @ManyToOne(() => Invoice, (invoice) => invoice.invoice_articles)
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @ManyToOne(() => Article, (article) => article.invoice_articles)
  @JoinColumn({ name: 'article_id' })
  article: Article;
}
