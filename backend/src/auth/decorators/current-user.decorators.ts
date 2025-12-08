import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { JwtPayload } from '../interfaces/jwt-payload.interface';

export const CurrentUser = createParamDecorator(
    (data: keyof JwtPayload | undefined, ctx: ExecutionContext): JwtPayload | number | undefined => {
      const request = ctx.switchToHttp().getRequest();
      return request.user as JwtPayload;  
    },
  );