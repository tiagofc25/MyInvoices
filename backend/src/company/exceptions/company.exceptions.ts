import { BadRequestException, NotFoundException, InternalServerErrorException } from '@nestjs/common';

export class CompanyNotFoundException extends NotFoundException {
  constructor(id?: number) {
    super({
      error: 'COMPANY_NOT_FOUND',
      message: id ? `Company with id ${id} not found` : 'Company not found',
      statusCode: 404,
    });
  }
}

export class CompanyAlreadyExistsException extends BadRequestException {
  constructor(siret: string) {
    super({
      error: 'COMPANY_SIRET_ALREADY_EXISTS',
      message: `A company with SIRET ${siret} already exists`,
      statusCode: 400,
    });
  }
}

export class CompanyCreationFailedException extends InternalServerErrorException {
  constructor() {
    super({
      error: 'COMPANY_CREATION_FAILED',
      message: 'Failed to create company due to a technical error',
      statusCode: 500,
    });
  }
}

export class CompanyUpdateFailedException extends InternalServerErrorException {
  constructor(id: number) {
    super({
      error: 'COMPANY_UPDATE_FAILED',
      message: `Failed to update company with id ${id}`,
      statusCode: 500,
    });
  }
}