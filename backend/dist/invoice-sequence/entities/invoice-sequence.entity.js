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
exports.InvoiceSequence = void 0;
const typeorm_1 = require("typeorm");
const company_entity_1 = require("../../company/entities/company.entity");
let InvoiceSequence = class InvoiceSequence {
    id;
    company_id;
    year;
    prefix;
    last_number;
    format;
    created_at;
    updated_at;
    company;
};
exports.InvoiceSequence = InvoiceSequence;
__decorate([
    (0, typeorm_1.PrimaryGeneratedColumn)(),
    __metadata("design:type", Number)
], InvoiceSequence.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int' }),
    __metadata("design:type", Number)
], InvoiceSequence.prototype, "company_id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', comment: '2024, 2025' }),
    __metadata("design:type", Number)
], InvoiceSequence.prototype, "year", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 255,
        nullable: true,
        comment: 'F, FA, FACT - Personnalisable',
    }),
    __metadata("design:type", String)
], InvoiceSequence.prototype, "prefix", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'int', default: 0 }),
    __metadata("design:type", Number)
], InvoiceSequence.prototype, "last_number", void 0);
__decorate([
    (0, typeorm_1.Column)({
        type: 'varchar',
        length: 255,
        nullable: true,
        comment: '{prefix}-{year}-{number:04d} => F-2024-0042',
    }),
    __metadata("design:type", String)
], InvoiceSequence.prototype, "format", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], InvoiceSequence.prototype, "created_at", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], InvoiceSequence.prototype, "updated_at", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => company_entity_1.Company, (company) => company.invoice_sequences),
    (0, typeorm_1.JoinColumn)({ name: 'company_id' }),
    __metadata("design:type", company_entity_1.Company)
], InvoiceSequence.prototype, "company", void 0);
exports.InvoiceSequence = InvoiceSequence = __decorate([
    (0, typeorm_1.Entity)('invoice_sequences')
], InvoiceSequence);
//# sourceMappingURL=invoice-sequence.entity.js.map