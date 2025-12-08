import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Company } from 'src/company/entities/company.entity';
import { InvoiceArticle } from 'src/invoice-article/entities/invoice-article.entity';

@Entity('articles')
export class Article {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  company_id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ type: 'decimal', nullable: true })
  default_unit_price_ht: number;

  @Column({ type: 'decimal', nullable: true })
  default_tva_rate: number;

  @Column({ type: 'varchar', length: 255, nullable: true })
  unit: string;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Company, (company) => company.articles)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @OneToMany(() => InvoiceArticle, (invoiceArticle) => invoiceArticle.article)
  invoice_articles: InvoiceArticle[];
}
