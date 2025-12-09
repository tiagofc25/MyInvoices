"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentStatusService = void 0;
const common_1 = require("@nestjs/common");
let PaymentStatusService = class PaymentStatusService {
    create(createPaymentStatusDto) {
        return 'This action adds a new paymentStatus';
    }
    findAll() {
        return `This action returns all paymentStatus`;
    }
    findOne(id) {
        return `This action returns a #${id} paymentStatus`;
    }
    update(id, updatePaymentStatusDto) {
        return `This action updates a #${id} paymentStatus`;
    }
    remove(id) {
        return `This action removes a #${id} paymentStatus`;
    }
};
exports.PaymentStatusService = PaymentStatusService;
exports.PaymentStatusService = PaymentStatusService = __decorate([
    (0, common_1.Injectable)()
], PaymentStatusService);
//# sourceMappingURL=payment-status.service.js.map