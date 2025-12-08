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
    nullable: true,
    comment: 'siret/autre',
  })
  company_registration_number: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  tva_number: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  street_number: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  street: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  postal_code: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  city: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  country: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  phone_number: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  logo_url: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  activity_category: string;

  @Column({ type: 'int', nullable: true, comment: 'en jours' })
  default_payment_terms: number;

  @Column({ type: 'int', nullable: true })
  default_payment_method_id: number;

  @Column({ type: 'text', nullable: true })
  notes: string;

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
  default_payment_method: PaymentMethod;

  @OneToMany(() => Invoice, (invoice) => invoice.client)
  invoices: Invoice[];
}
