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
import { Client } from 'src/client/entities/client.entity';
import { PaymentMethod } from 'src/payment-method/entities/payment-method.entity';
import { InvoiceArticle } from 'src/invoice-article/entities/invoice-article.entity';

export type InvoiceStatus = 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';

@Entity('invoices')
export class Invoice {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  company_id: number;

  @Column({ type: 'int' })
  client_id: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'UNIQUE par company',
  })
  invoice_number: string;

  @Column({ type: 'date' })
  invoice_date: Date;

  @Column({ type: 'date', nullable: true })
  due_date: Date;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'draft, sent, paid, overdue, cancelled',
  })
  status: InvoiceStatus;

  @Column({ type: 'decimal', nullable: true })
  subtotal_ht: number;

  @Column({ type: 'decimal', nullable: true })
  total_tva: number;

  @Column({ type: 'decimal', nullable: true })
  total_ttc: number;

  @Column({ type: 'varchar', length: 255, default: 'EUR' })
  currency: string;

  @Column({ type: 'int', nullable: true })
  payment_method_id: number;

  @Column({ type: 'text', nullable: true })
  payment_conditions: string;

  @Column({ type: 'text', nullable: true })
  notes: string;

  @Column({ type: 'timestamp', nullable: true })
  paid_at: Date;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Company, (company) => company.invoices)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => Client, (client) => client.invoices)
  @JoinColumn({ name: 'client_id' })
  client: Client;

  @ManyToOne(() => PaymentMethod, (paymentMethod) => paymentMethod.invoices)
  @JoinColumn({ name: 'payment_method_id' })
  payment_method: PaymentMethod;

  @OneToMany(() => InvoiceArticle, (invoiceArticle) => invoiceArticle.invoice)
  invoice_articles: InvoiceArticle[];
}
