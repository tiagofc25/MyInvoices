import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from 'src/users/users.entity';

export type EntityType =
  | 'company_logo'
  | 'client_logo'
  | 'user_avatar'
  | 'invoice_pdf'
  | 'invoice_attachment'
  | 'product_image';

@Entity('attachments')
export class Attachment {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment:
      'company_logo, client_logo, user_avatar, invoice_pdf, invoice_attachment, product_image',
  })
  entity_type: EntityType;

  @Column({ type: 'int' })
  entity_id: number;

  @Column({ type: 'varchar', length: 255 })
  file_name: string;

  @Column({ type: 'varchar', length: 255 })
  file_path: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  file_url: string;

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: 'image/png, application/pdf',
  })
  mime_type: string;

  @Column({ type: 'int', nullable: true, comment: 'bytes' })
  file_size: number;

  @Column({ type: 'boolean', default: false })
  is_primary: boolean;

  @Column({ type: 'int', nullable: true })
  uploaded_by_user_id: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.attachments)
  @JoinColumn({ name: 'uploaded_by_user_id' })
  uploaded_by_user: User;
}
