import { UserRole } from 'src/user-roles/entities/user-role.entity';
export declare class Permission {
    id: number;
    name: string;
    userrole_id: number;
    userrole: UserRole;
}
