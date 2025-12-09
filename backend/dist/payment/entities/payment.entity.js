"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Payment = void 0;
const typeorm_1 = require("typeorm");
const invoice_entity_1 = require("../../invoice/entities/invoice.entity");
const payment_status_entity_1 = require("../../payment-status/entities/payment-status.entity");
let Payment = class Payment {
    id;
    invoice_id;
    payment_status_id;
    year;
    last_number;
    format;
    created_at;
    updated_at;
    invoice;
    payment_status;
};
exports.Payment = Payment;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], Payment.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], Payment.prototype, "invoice_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], Payment.prototype, "payment_status_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', comment: '2024, 2025' }),
    __metadata("design:type", Number)
], Payment.prototype, "year", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], Payment.prototype, "last_number", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 255,
        nullable: true,
        comment: '{prefix}-{year}-{number:04d} => F-2024-0042',
    }),
    __metadata("design:type", String)
], Payment.prototype, "format", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], Payment.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], Payment.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => invoice_entity_1.Invoice, (invoice) => invoice.id),
    (0, typeorm_1.JoinColumn)({ name: 'invoice_id' }),
    __metadata("design:type", invoice_entity_1.Invoice)
], Payment.prototype, "invoice", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => payment_status_entity_1.PaymentStatus, (paymentStatus) => paymentStatus.id),
    (0, typeorm_1.JoinColumn)({ name: 'payment_status_id' }),
    __metadata("design:type", payment_status_entity_1.PaymentStatus)
], Payment.prototype, "payment_status", void 0);
exports.Payment = Payment = __decorate([
    (0, typeorm_1.Entity)('paiement')
], Payment);
//# sourceMappingURL=payment.entity.js.map