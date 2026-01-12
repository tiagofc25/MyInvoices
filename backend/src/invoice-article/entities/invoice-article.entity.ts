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

  @Column({ type: 'int', nullable: true })
  article_id: number | null;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  unit_price_ht: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 20 })
  tva_rate: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  quantity: number;

  @Column({ type: 'varchar', length: 50, nullable: true })
  unit: string;

  // Relations
  @ManyToOne(() => Invoice, (invoice) => invoice.invoice_articles)
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @ManyToOne(() => Article, (article) => article.invoice_articles, { nullable: true })
  @JoinColumn({ name: 'article_id' })
  article: Article;
}
