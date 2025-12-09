import { PaymentStatusService } from './payment-status.service';
import { CreatePaymentStatusDto } from './dto/create-payment-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
export declare class PaymentStatusController {
    private readonly paymentStatusService;
    constructor(paymentStatusService: PaymentStatusService);
    create(createPaymentStatusDto: CreatePaymentStatusDto): string;
    findAll(): string;
    findOne(id: string): string;
    update(id: string, updatePaymentStatusDto: UpdatePaymentStatusDto): string;
    remove(id: string): string;
}
