import { User } from 'src/users/users.entity';
export type EntityType = 'company_logo' | 'client_logo' | 'user_avatar' | 'invoice_pdf' | 'invoice_attachment' | 'product_image';
export declare class Attachment {
    id: number;
    entity_type: EntityType;
    entity_id: number;
    file_name: string;
    file_path: string;
    file_url: string;
    mime_type: string;
    file_size: number;
    is_primary: boolean;
    uploaded_by_user_id: number;
    created_at: Date;
    updated_at: Date;
    uploaded_by_user: User;
}
