import { User } from 'src/users/users.entity';
export declare class Profile {
    id: number;
    user_id: number;
    first_name: string;
    last_name: string;
    phone: string;
    created_at: Date;
    updated_at: Date;
    user: User;
}
