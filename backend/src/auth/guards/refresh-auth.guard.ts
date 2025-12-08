
import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import { Observable } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenExpiredException, RefreshTokenInvalidException, RefreshTokenMissingException } from '../exceptions/auth.exceptions';


@Injectable()
export class RefreshAuthGuard implements CanActivate {

  constructor(private jwtService: JwtService, private configService: ConfigService) {}
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();

    const refreshToken = request.cookies['refresh_token'];

    if (!refreshToken) {
      throw new RefreshTokenMissingException();
    }

    try {
      const payload = this.jwtService.verify(refreshToken, {
        secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      });

      request.user = payload;
    } catch (error) {
        if(error instanceof TokenExpiredError) {
            throw new RefreshTokenExpiredException();
        }

        throw new RefreshTokenInvalidException();
    }

    return true;
  }
}
