import { CreateInvoiceSequenceDto } from './dto/create-invoice-sequence.dto';
import { UpdateInvoiceSequenceDto } from './dto/update-invoice-sequence.dto';
export declare class InvoiceSequenceService {
    create(createInvoiceSequenceDto: CreateInvoiceSequenceDto): string;
    findAll(): string;
    findOne(id: number): string;
    update(id: number, updateInvoiceSequenceDto: UpdateInvoiceSequenceDto): string;
    remove(id: number): string;
}
