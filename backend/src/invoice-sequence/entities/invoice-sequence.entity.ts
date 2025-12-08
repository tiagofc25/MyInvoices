import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Company } from 'src/company/entities/company.entity';

@Entity('invoice_sequences')
export class InvoiceSequence {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  company_id: number;

  @Column({ type: 'int', comment: '2024, 2025' })
  year: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'F, FA, FACT - Personnalisable',
  })
  prefix: string;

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
  @ManyToOne(() => Company, (company) => company.invoice_sequences)
  @JoinColumn({ name: 'company_id' })
  company: Company;
}
