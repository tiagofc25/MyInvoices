import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { User } from '../users/users.entity';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { JwtService } from '@nestjs/jwt';

export type SignInResponse = {
  user: User;
  access_token: string;
}

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService : JwtService) {}

  async signIn(signInDto: SignInDto): Promise<SignInResponse> {
    const { email, password } = signInDto;

    const user = await this.usersService.findOne(email);

    const isPasswordValid = user ? await bcrypt.compare(password, user?.password) : false;

    if (!user || !isPasswordValid) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    const payload = { sub: user?.id, username: user?.email };

    return {
       user: user as User,
       access_token: this.jwtService.sign(payload),
    }   
  }


  async signUp(signUpDto: SignUpDto): Promise<User> {

    const { email, password } = signUpDto;
    
    const user = await this.usersService.findOne(email);

    if (user) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = this.usersService.create({
      email,
      password: hashedPassword,
    });


    return newUser;
  }
}
