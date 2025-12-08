import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { User } from 'src/users/users.entity';
import { Permission } from 'src/permission/entities/permission.entity';

@Entity('userroles')
export class UserRole {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 255 })
  role: string;

  // Relations
  @OneToMany(() => User, (user) => user.userrole)
  users: User[];

  @OneToMany(() => Permission, (permission) => permission.userrole)
  permissions: Permission[];
}
