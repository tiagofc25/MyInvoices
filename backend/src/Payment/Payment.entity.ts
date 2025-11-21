import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Invoice } from '../Invoice/Invoice.entity';
import { PaymentStatus } from '../PaymentStatus/PaymentStatus.entity';

@Entity('paiement')
export class Paiement {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  invoice_id: number;

  @Column({ type: 'int' })
  payment_status_id: number;

  @Column({ type: 'int', comment: '2024, 2025' })
  year: number;

  @Column({ type: 'int', default: 0 })
  last_number: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '{prefix}-{year}-{number:04d} => F-2024-0042',
  })
  format: string;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => Invoice, (invoice) => invoice.id)
  @JoinColumn({ name: 'invoice_id' })
  invoice: Invoice;

  @ManyToOne(() => PaymentStatus, (paymentStatus) => paymentStatus.id)
  @JoinColumn({ name: 'payment_status_id' })
  payment_status: PaymentStatus;
}
