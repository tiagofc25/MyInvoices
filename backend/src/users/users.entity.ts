import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  OneToOne,
  OneToMany,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { UserRole } from 'src/user-roles/entities/user-role.entity';
import { Profile } from 'src/profile/entities/profile.entity';
import { Attachment } from 'src/attachment/entities/attachment.entity';
import { CompanyUser } from 'src/company-user/entities/company-user.entity';
import { Exclude } from 'class-transformer';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255, nullable: true })
  @Exclude()
  password: string | null;

  @Column({ type: 'boolean', default: true })
  is_active: boolean;

  @Column({ 
    type: 'enum',
    enum: ['active', 'pending', 'suspended'],
    default: 'active'
  })
  account_status: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  @Exclude()
  activation_token: string | null;

  @Column({ type: 'datetime', nullable: true })
  token_expiry: Date | null;

  @Column({ type: 'int', nullable: true })
  userrole_id: number;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @OneToMany(() => CompanyUser, (companyUser) => companyUser.user)
  company_users: CompanyUser[];

  @ManyToOne(() => UserRole, (userRole) => userRole.users)
  @JoinColumn({ name: 'userrole_id' })
  userrole: UserRole;

  @OneToOne(() => Profile, (profile) => profile.user)
  profile: Profile;

  @OneToMany(() => Attachment, (attachment) => attachment.uploaded_by_user)
  attachments: Attachment[];
}
