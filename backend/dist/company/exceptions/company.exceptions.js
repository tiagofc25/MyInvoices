"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CompanyUpdateFailedException = exports.CompanyCreationFailedException = exports.CompanyAlreadyExistsException = exports.CompanyNotFoundException = void 0;
const common_1 = require("@nestjs/common");
class CompanyNotFoundException extends common_1.NotFoundException {
    constructor(id) {
        super({
            error: 'COMPANY_NOT_FOUND',
            message: id ? `Company with id ${id} not found` : 'Company not found',
            statusCode: 404,
        });
    }
}
exports.CompanyNotFoundException = CompanyNotFoundException;
class CompanyAlreadyExistsException extends common_1.BadRequestException {
    constructor(siret) {
        super({
            error: 'COMPANY_ALREADY_EXISTS',
            message: `A company with SIRET ${siret} already exists`,
            statusCode: 400,
        });
    }
}
exports.CompanyAlreadyExistsException = CompanyAlreadyExistsException;
class CompanyCreationFailedException extends common_1.InternalServerErrorException {
    constructor() {
        super({
            error: 'COMPANY_CREATION_FAILED',
            message: 'Failed to create company due to a technical error',
            statusCode: 500,
        });
    }
}
exports.CompanyCreationFailedException = CompanyCreationFailedException;
class CompanyUpdateFailedException extends common_1.InternalServerErrorException {
    constructor(id) {
        super({
            error: 'COMPANY_UPDATE_FAILED',
            message: `Failed to update company with id ${id}`,
            statusCode: 500,
        });
    }
}
exports.CompanyUpdateFailedException = CompanyUpdateFailedException;
//# sourceMappingURL=company.exceptions.js.map