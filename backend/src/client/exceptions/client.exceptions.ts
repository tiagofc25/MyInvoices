import {
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
  ConflictException,
} from '@nestjs/common';

export class ClientNotFoundExcepetion extends NotFoundException {
  constructor(client_id?: number) {
    super({
      error: 'CLIENT_NOT_FOUND',
      message: client_id
        ? `Client with id ${client_id} not found`
        : `Client not found`,
      statusCode: 404,
    });
  }
}

export class ClientAlreadyExistException extends BadRequestException {
  constructor(company_registration_number: string) {
    super({
      error: 'CLIENT_ALREDY_EXIST',
      message: `This client ${company_registration_number} already exist for your company`,
      statusCode: 400,
    });
  }
}

export class ClientCreationFailedException extends InternalServerErrorException {
  constructor() {
    super({
      error: 'CLIENT_CREATION_FAILED',
      message: 'Failed to create client due to internal server error',
      statusCode: 500,
    });
  }
}

export class ClientUpdateFailedException extends InternalServerErrorException {
  constructor(client_id) {
    super({
      error: 'CLIENT_UPDATE_FAILED',
      message: `Failed to update client ${client_id}`,
      statusCode: 500,
    });
  }
}

export class ClientHasInvoicesException extends ConflictException {
  constructor(client_id: number) {
    super({
      error: 'CLIENT_HAS_INVOICES',
      message: `Cannot delete client ${client_id} because it has invoices. Archive it instead.`,
      statusCode: 409,
    });
  }
}
