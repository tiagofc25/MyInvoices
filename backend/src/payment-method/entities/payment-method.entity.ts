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
import { Invoice } from 'src/invoice/entities/invoice.entity';

@Entity('payment_methods')
export class PaymentMethod {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  company_id: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'virement, chèque, espèces, CB',
  })
  name: string;

  @Column({ type: 'text', nullable: true, comment: 'IBAN, instructions' })
  description: string;

  @Column({ type: 'boolean', default: false })
  is_default: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Company, (company) => company.payment_methods)
  @JoinColumn({ name: 'company_id' })
  company: Company;

  @OneToMany(() => Client, (client) => client.default_payment_method)
  clients: Client[];

  @OneToMany(() => Invoice, (invoice) => invoice.payment_method)
  invoices: Invoice[];
}
