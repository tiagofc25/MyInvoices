import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { CompanyUser } from 'src/company-user/entities/company-user.entity';
import { Client } from 'src/client/entities/client.entity';
import { PaymentMethod } from 'src/payment-method/entities/payment-method.entity';
import { Invoice } from 'src/invoice/entities/invoice.entity';
import { Article } from 'src/article/entities/article.entity';
import { InvoiceSequence } from 'src/invoice-sequence/entities/invoice-sequence.entity';
import { CompanyStatus } from '../enums/company-status.enum';

@Entity('company')
export class Company {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  legal_form: string;

  @Column({ type: 'decimal', nullable: true })
  capital: number;

  @Column({ type: 'varchar', length: 255, nullable: false })
  siret: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  rcs_city: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  rcs: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  tva_intracom: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  street_number: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  rm: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  street: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  postal_code: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  city: string;

  @Column({ type: 'varchar', length: 255, default: 'FR' })
  country: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  phone_number: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  logo_url: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  activity_category: string;

  @Column({
    type: 'enum',
    enum: CompanyStatus,
    default: CompanyStatus.ONBOARDING_PENDING,
  })
  status: CompanyStatus;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @OneToMany(() => CompanyUser, (companyUser) => companyUser.company)
  company_users: CompanyUser[];

  @OneToMany(() => Client, (client) => client.company)
  clients: Client[];

  @OneToMany(() => PaymentMethod, (paymentMethod) => paymentMethod.company)
  payment_methods: PaymentMethod[];

  @OneToMany(() => Invoice, (invoice) => invoice.company)
  invoices: Invoice[];

  @OneToMany(() => Article, (article) => article.company)
  articles: Article[];

  @OneToMany(() => InvoiceSequence, (sequence) => sequence.company)
  invoice_sequences: InvoiceSequence[];
}
