"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.InvoiceArticleService = void 0;
const common_1 = require("@nestjs/common");
let InvoiceArticleService = class InvoiceArticleService {
    create(createInvoiceArticleDto) {
        return 'This action adds a new invoiceArticle';
    }
    findAll() {
        return `This action returns all invoiceArticle`;
    }
    findOne(id) {
        return `This action returns a #${id} invoiceArticle`;
    }
    update(id, updateInvoiceArticleDto) {
        return `This action updates a #${id} invoiceArticle`;
    }
    remove(id) {
        return `This action removes a #${id} invoiceArticle`;
    }
};
exports.InvoiceArticleService = InvoiceArticleService;
exports.InvoiceArticleService = InvoiceArticleService = __decorate([
    (0, common_1.Injectable)()
], InvoiceArticleService);
//# sourceMappingURL=invoice-article.service.js.map