import { CreatePaymentStatusDto } from './dto/create-payment-status.dto';
import { UpdatePaymentStatusDto } from './dto/update-payment-status.dto';
export declare class PaymentStatusService {
    create(createPaymentStatusDto: CreatePaymentStatusDto): string;
    findAll(): string;
    findOne(id: number): string;
    update(id: number, updatePaymentStatusDto: UpdatePaymentStatusDto): string;
    remove(id: number): string;
}
