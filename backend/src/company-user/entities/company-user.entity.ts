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
import { Company } from 'src/company/entities/company.entity';
import { CompanyUserRole } from '../enums/company-user-role.enum';

@Entity('company_user')
export class CompanyUser {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'int' })
  user_id: number;

  @Column({ type: 'int' })
  company_id: number;

  @Column({
    type: 'enum',
    enum: CompanyUserRole,
    default: CompanyUserRole.MEMBER,
  })
  role: CompanyUserRole;

  @Column({ type: 'boolean', default: false })
  is_blocked: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.company_users)
  @JoinColumn({ name: 'user_id' })
  user: User;

  @ManyToOne(() => Company, (company) => company.company_users)
  @JoinColumn({ name: 'company_id' })
  company: Company;
}

