import { UnauthorizedException } from '@nestjs/common';
export declare class RefreshTokenMissingException extends UnauthorizedException {
    constructor();
}
export declare class RefreshTokenExpiredException extends UnauthorizedException {
    constructor();
}
export declare class RefreshTokenInvalidException extends UnauthorizedException {
    constructor();
}
export declare class RefreshTokenUserNotFoundException extends UnauthorizedException {
    constructor();
}
export declare class AccessTokenMissingException extends UnauthorizedException {
    constructor();
}
export declare class AccessTokenExpiredException extends UnauthorizedException {
    constructor();
}
