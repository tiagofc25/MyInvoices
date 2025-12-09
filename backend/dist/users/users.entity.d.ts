import { Company } from 'src/company/entities/company.entity';
import { UserRole } from 'src/user-roles/entities/user-role.entity';
import { Profile } from 'src/profile/entities/profile.entity';
import { Attachment } from 'src/attachment/entities/attachment.entity';
export declare class User {
    id: number;
    company_id: number;
    email: string;
    password: string;
    is_active: boolean;
    userrole_id: number;
    created_at: Date;
    updated_at: Date;
    company: Company;
    userrole: UserRole;
    profile: Profile;
    attachments: Attachment[];
}
