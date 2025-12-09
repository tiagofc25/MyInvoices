import type { Response } from 'express';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/signin.dto';
import { SignUpDto } from './dto/signup.dto';
export declare class AuthController {
    private authService;
    constructor(authService: AuthService);
    signIn(signInDto: SignInDto, res: Response): Promise<{
        access_token: string;
    }>;
    signUp(signUpDto: SignUpDto): Promise<import("../users/users.entity").User>;
    refreshToken(user: {
        sub: number;
    }, res: Response): Promise<{
        access_token: string;
    }>;
    logout(res: Response): Promise<{
        message: string;
    }>;
    private setRefreshTokenCookie;
}
