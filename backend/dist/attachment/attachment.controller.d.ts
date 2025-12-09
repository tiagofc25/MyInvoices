import { AttachmentService } from './attachment.service';
import { CreateAttachmentDto } from './dto/create-attachment.dto';
import { UpdateAttachmentDto } from './dto/update-attachment.dto';
export declare class AttachmentController {
    private readonly attachmentService;
    constructor(attachmentService: AttachmentService);
    create(createAttachmentDto: CreateAttachmentDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updateAttachmentDto: UpdateAttachmentDto): string;
    remove(id: string): string;
}
