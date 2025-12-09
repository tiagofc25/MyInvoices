import { User } from 'src/users/users.entity';
import { Permission } from 'src/permission/entities/permission.entity';
export declare class UserRole {
    id: number;
    role: string;
    users: User[];
    permissions: Permission[];
}
