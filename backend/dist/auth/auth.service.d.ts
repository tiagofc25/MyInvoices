import { UsersService } from '../users/users.service';
import { User } from '../users/users.entity';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
export type AuthTokens = {
    access_token: string;
    refresh_token: string;
};
export declare class AuthService {
    private usersService;
    private jwtService;
    private configService;
    constructor(usersService: UsersService, jwtService: JwtService, configService: ConfigService);
    signIn(signInDto: SignInDto): Promise<AuthTokens>;
    signUp(signUpDto: SignUpDto): Promise<User>;
    refreshAccessToken(payload: {
        sub: number;
    }): Promise<AuthTokens>;
    private generateTokens;
}
