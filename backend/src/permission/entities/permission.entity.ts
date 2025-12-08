import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { UserRole } from 'src/user-roles/entities/user-role.entity';

@Entity('permissions')
export class Permission {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'int', nullable: true })
  userrole_id: number;

  // Relations
  @ManyToOne(() => UserRole, (userRole) => userRole.permissions)
  @JoinColumn({ name: 'userrole_id' })
  userrole: UserRole;
}
