import { UnauthorizedException } from '@nestjs/common';

export class RefreshTokenMissingException extends UnauthorizedException {
  constructor() {
    super({
      error: 'REFRESH_TOKEN_MISSING',
      message: 'Refresh token is required but was not provided',
      statusCode: 401,
    });
  }
}

export class RefreshTokenExpiredException extends UnauthorizedException {
  constructor() {
    super({
      error: 'REFRESH_TOKEN_EXPIRED',
      message: 'Refresh token has expired, please sign in again',
      statusCode: 401,
    });
  }
}

export class RefreshTokenInvalidException extends UnauthorizedException {
  constructor() {
    super({
      error: 'REFRESH_TOKEN_INVALID',
      message: 'Refresh token is invalid or has been revoked',
      statusCode: 401,
    });
  }
}

export class RefreshTokenUserNotFoundException extends UnauthorizedException {
  constructor() {
    super({
      error: 'REFRESH_TOKEN_USER_NOT_FOUND',
      message: 'Refresh token is invalid for this user',
      statusCode: 401,
    });
  }
}

export class AccessTokenMissingException extends UnauthorizedException {
  constructor() {
    super({
      error: 'ACCESS_TOKEN_MISSING',
      message: 'Authorization header with Bearer token is required',
      statusCode: 401,
    });
  }
}

export class AccessTokenExpiredException extends UnauthorizedException {
  constructor() {
    super({
      error: 'ACCESS_TOKEN_EXPIRED',
      message: 'Access token has expired, please refresh your token',
      statusCode: 401,
    });
  }
}