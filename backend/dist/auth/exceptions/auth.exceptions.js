"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AccessTokenExpiredException = exports.AccessTokenMissingException = exports.RefreshTokenUserNotFoundException = exports.RefreshTokenInvalidException = exports.RefreshTokenExpiredException = exports.RefreshTokenMissingException = void 0;
const common_1 = require("@nestjs/common");
class RefreshTokenMissingException extends common_1.UnauthorizedException {
    constructor() {
        super({
            error: 'REFRESH_TOKEN_MISSING',
            message: 'Refresh token is required but was not provided',
            statusCode: 401,
        });
    }
}
exports.RefreshTokenMissingException = RefreshTokenMissingException;
class RefreshTokenExpiredException extends common_1.UnauthorizedException {
    constructor() {
        super({
            error: 'REFRESH_TOKEN_EXPIRED',
            message: 'Refresh token has expired, please sign in again',
            statusCode: 401,
        });
    }
}
exports.RefreshTokenExpiredException = RefreshTokenExpiredException;
class RefreshTokenInvalidException extends common_1.UnauthorizedException {
    constructor() {
        super({
            error: 'REFRESH_TOKEN_INVALID',
            message: 'Refresh token is invalid or has been revoked',
            statusCode: 401,
        });
    }
}
exports.RefreshTokenInvalidException = RefreshTokenInvalidException;
class RefreshTokenUserNotFoundException extends common_1.UnauthorizedException {
    constructor() {
        super({
            error: 'REFRESH_TOKEN_USER_NOT_FOUND',
            message: 'Refresh token is invalid for this user',
            statusCode: 401,
        });
    }
}
exports.RefreshTokenUserNotFoundException = RefreshTokenUserNotFoundException;
class AccessTokenMissingException extends common_1.UnauthorizedException {
    constructor() {
        super({
            error: 'ACCESS_TOKEN_MISSING',
            message: 'Authorization header with Bearer token is required',
            statusCode: 401,
        });
    }
}
exports.AccessTokenMissingException = AccessTokenMissingException;
class AccessTokenExpiredException extends common_1.UnauthorizedException {
    constructor() {
        super({
            error: 'ACCESS_TOKEN_EXPIRED',
            message: 'Access token has expired, please refresh your token',
            statusCode: 401,
        });
    }
}
exports.AccessTokenExpiredException = AccessTokenExpiredException;
//# sourceMappingURL=auth.exceptions.js.map