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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentStatusController = void 0;
const common_1 = require("@nestjs/common");
const payment_status_service_1 = require("./payment-status.service");
const create_payment_status_dto_1 = require("./dto/create-payment-status.dto");
const update_payment_status_dto_1 = require("./dto/update-payment-status.dto");
let PaymentStatusController = class PaymentStatusController {
    paymentStatusService;
    constructor(paymentStatusService) {
        this.paymentStatusService = paymentStatusService;
    }
    create(createPaymentStatusDto) {
        return this.paymentStatusService.create(createPaymentStatusDto);
    }
    findAll() {
        return this.paymentStatusService.findAll();
    }
    findOne(id) {
        return this.paymentStatusService.findOne(+id);
    }
    update(id, updatePaymentStatusDto) {
        return this.paymentStatusService.update(+id, updatePaymentStatusDto);
    }
    remove(id) {
        return this.paymentStatusService.remove(+id);
    }
};
exports.PaymentStatusController = PaymentStatusController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_payment_status_dto_1.CreatePaymentStatusDto]),
    __metadata("design:returntype", void 0)
], PaymentStatusController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], PaymentStatusController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PaymentStatusController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_payment_status_dto_1.UpdatePaymentStatusDto]),
    __metadata("design:returntype", void 0)
], PaymentStatusController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], PaymentStatusController.prototype, "remove", null);
exports.PaymentStatusController = PaymentStatusController = __decorate([
    (0, common_1.Controller)('payment-status'),
    __metadata("design:paramtypes", [payment_status_service_1.PaymentStatusService])
], PaymentStatusController);
//# sourceMappingURL=payment-status.controller.js.map