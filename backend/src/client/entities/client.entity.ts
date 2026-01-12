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
import { PaymentMethod } from 'src/payment-method/entities/payment-method.entity';
import { Invoice } from 'src/invoice/entities/invoice.entity';

@Entity('clients')
export class Client {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  company_id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: false,
    comment: 'siret/autre',
  })
  company_registration_number: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  tva_number: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  street_number: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  street: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  postal_code: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  city: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  country: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  phone_number: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  logo_url: string | null;

  @Column({ type: 'varchar', length: 255, nullable: true })
  activity_category: string | null;

  @Column({ type: 'int', nullable: true, comment: 'en jours' })
  default_payment_terms: number | null;

  @Column({ type: 'int', nullable: true })
  default_payment_method_id: number | null;

  @Column({ type: 'boolean', default: false })
  archived: boolean;

  @Column({ type: 'text', nullable: true })
  notes: string | null;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Company, (company) => company.clients)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @ManyToOne(() => PaymentMethod, (paymentMethod) => paymentMethod.clients)
  @JoinColumn({ name: 'default_payment_method_id' })
  default_payment_method: PaymentMethod | null;

  @OneToMany(() => Invoice, (invoice) => invoice.client)
  invoices: Invoice[];
}
