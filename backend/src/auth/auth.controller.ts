
import { Body, Controller, Post, HttpCode, HttpStatus, UseInterceptors, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/signin.dto';
import { SignUpDto } from './dto/signup.dto';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { RefreshAuthGuard } from './guards/refresh-auth.guard';
import { CurrentUser } from './decorators/current-user.decorators';

@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('signin')
  async signIn(@Body() signInDto: SignInDto) {
    const tokens = await this.authService.signIn(signInDto);

    // Renvoie les deux tokens pour stockage dans localStorage côté frontend
    return { 
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token
    };
  }

  @HttpCode(HttpStatus.CREATED)
  @Post('signup')
  signUp(@Body() signUpDto: SignUpDto) {
    return this.authService.signUp(signUpDto);
  }

  @UseGuards(RefreshAuthGuard)
  @Post('refresh')
  async refreshToken(@CurrentUser() user: { sub: number }) {
    const tokens = await this.authService.refreshAccessToken({sub: user.sub});
    
    // Renvoie les deux tokens pour stockage dans localStorage côté frontend
    return { 
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token
    };
  }

  @Post('logout')
  async logout() {
    // Le logout est maintenant géré côté frontend en supprimant les tokens du localStorage
    return { message: 'Logged out successfully' };
  }
}
