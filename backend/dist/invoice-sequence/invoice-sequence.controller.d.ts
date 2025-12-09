import { InvoiceSequenceService } from './invoice-sequence.service';
import { CreateInvoiceSequenceDto } from './dto/create-invoice-sequence.dto';
import { UpdateInvoiceSequenceDto } from './dto/update-invoice-sequence.dto';
export declare class InvoiceSequenceController {
    private readonly invoiceSequenceService;
    constructor(invoiceSequenceService: InvoiceSequenceService);
    create(createInvoiceSequenceDto: CreateInvoiceSequenceDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updateInvoiceSequenceDto: UpdateInvoiceSequenceDto): string;
    remove(id: string): string;
}
