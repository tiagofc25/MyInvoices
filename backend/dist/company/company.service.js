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
exports.CompanyService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const company_entity_1 = require("./entities/company.entity");
const company_exceptions_1 = require("./exceptions/company.exceptions");
let CompanyService = class CompanyService {
    companyRepository;
    constructor(companyRepository) {
        this.companyRepository = companyRepository;
    }
    async create(createCompanyDto) {
        const existing = await this.companyRepository.findOne({
            where: { siret: createCompanyDto.siret },
        });
        if (existing) {
            throw new company_exceptions_1.CompanyAlreadyExistsException(createCompanyDto.siret);
        }
        const company = this.companyRepository.create(createCompanyDto);
        return this.companyRepository.save(company);
    }
    async findAll() {
        return await this.companyRepository.find();
    }
    async findOne(id) {
        const company = await this.companyRepository.findOne({ where: { id } });
        if (!company) {
            throw new company_exceptions_1.CompanyNotFoundException(id);
        }
        return company;
    }
    async update(id, updateCompanyDto) {
        const company = await this.findOne(id);
        if (updateCompanyDto.siret) {
            const existing = await this.companyRepository.findOne({ where: { siret: updateCompanyDto.siret } });
            if (existing) {
                throw new company_exceptions_1.CompanyAlreadyExistsException(updateCompanyDto.siret);
            }
        }
        Object.assign(company, updateCompanyDto);
        return await this.companyRepository.save(company);
    }
    async remove(id) {
        await this.findOne(id);
        await this.companyRepository.delete(id);
    }
};
exports.CompanyService = CompanyService;
exports.CompanyService = CompanyService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(company_entity_1.Company)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], CompanyService);
//# sourceMappingURL=company.service.js.map