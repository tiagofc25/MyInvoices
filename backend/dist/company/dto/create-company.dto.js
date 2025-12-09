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
exports.CreateCompanyDto = exports.LegalForm = void 0;
const class_validator_1 = require("class-validator");
var LegalForm;
(function (LegalForm) {
    LegalForm["SASU"] = "SASU";
    LegalForm["SAS"] = "SAS";
    LegalForm["SARL"] = "SARL";
    LegalForm["SA"] = "SA";
    LegalForm["EURL"] = "EURL";
    LegalForm["EI"] = "EI";
    LegalForm["MICRO"] = "MICRO";
})(LegalForm || (exports.LegalForm = LegalForm = {}));
class CreateCompanyDto {
    name;
    legal_form;
    siret;
    capital;
    rcs_city;
    rcs;
    tva_intracom;
    street_number;
    rm;
    street;
    postal_code;
    city;
    country;
    email;
    phone_number;
    logo_url;
    activity_category;
}
exports.CreateCompanyDto = CreateCompanyDto;
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: 'Name is required' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "name", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: 'Legal form is required' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsEnum)(LegalForm),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "legal_form", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: 'siret is required' }),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.Length)(14, 14, { message: 'Siret must contain exactly 14 digits' }),
    (0, class_validator_1.Matches)(/^\d{14}$/, { message: 'Siret must contain only numbers' }),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "siret", void 0);
__decorate([
    (0, class_validator_1.IsNumber)({}, { message: 'Capital must be a number' }),
    (0, class_validator_1.IsOptional)(),
    __metadata("design:type", Number)
], CreateCompanyDto.prototype, "capital", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "rcs_city", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "rcs", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(20),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "tva_intracom", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(10),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "street_number", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(50),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "rm", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(255),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "street", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(10),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "postal_code", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "city", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "country", void 0);
__decorate([
    (0, class_validator_1.IsNotEmpty)({ message: 'email is required' }),
    (0, class_validator_1.IsEmail)({}, { message: 'Email must be a valid email' }),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(20),
    (0, class_validator_1.Matches)(/^(\+33|0)[1-9](\d{2}){4}$/, { message: 'Phone number must be a valid phone number' }),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "phone_number", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.IsUrl)({}, { message: 'URL du logo invalide' }),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "logo_url", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MaxLength)(100),
    __metadata("design:type", String)
], CreateCompanyDto.prototype, "activity_category", void 0);
//# sourceMappingURL=create-company.dto.js.map