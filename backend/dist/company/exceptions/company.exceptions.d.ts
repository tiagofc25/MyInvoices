import { BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';
export declare class CompanyNotFoundException extends NotFoundException {
    constructor(id?: number);
}
export declare class CompanyAlreadyExistsException extends BadRequestException {
    constructor(siret: string);
}
export declare class CompanyCreationFailedException extends InternalServerErrorException {
    constructor();
}
export declare class CompanyUpdateFailedException extends InternalServerErrorException {
    constructor(id: number);
}
