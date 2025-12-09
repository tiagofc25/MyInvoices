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
exports.InvoiceArticleController = void 0;
const common_1 = require("@nestjs/common");
const invoice_article_service_1 = require("./invoice-article.service");
const create_invoice_article_dto_1 = require("./dto/create-invoice-article.dto");
const update_invoice_article_dto_1 = require("./dto/update-invoice-article.dto");
let InvoiceArticleController = class InvoiceArticleController {
    invoiceArticleService;
    constructor(invoiceArticleService) {
        this.invoiceArticleService = invoiceArticleService;
    }
    create(createInvoiceArticleDto) {
        return this.invoiceArticleService.create(createInvoiceArticleDto);
    }
    findAll() {
        return this.invoiceArticleService.findAll();
    }
    findOne(id) {
        return this.invoiceArticleService.findOne(+id);
    }
    update(id, updateInvoiceArticleDto) {
        return this.invoiceArticleService.update(+id, updateInvoiceArticleDto);
    }
    remove(id) {
        return this.invoiceArticleService.remove(+id);
    }
};
exports.InvoiceArticleController = InvoiceArticleController;
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_invoice_article_dto_1.CreateInvoiceArticleDto]),
    __metadata("design:returntype", void 0)
], InvoiceArticleController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], InvoiceArticleController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InvoiceArticleController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_invoice_article_dto_1.UpdateInvoiceArticleDto]),
    __metadata("design:returntype", void 0)
], InvoiceArticleController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], InvoiceArticleController.prototype, "remove", null);
exports.InvoiceArticleController = InvoiceArticleController = __decorate([
    (0, common_1.Controller)('invoice-article'),
    __metadata("design:paramtypes", [invoice_article_service_1.InvoiceArticleService])
], InvoiceArticleController);
//# sourceMappingURL=invoice-article.controller.js.map