
import { Body, Controller, Post, HttpCode, HttpStatus, UseInterceptors, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { SignInDto } from './dto/signin.dto';
import { SignUpDto } from './dto/signup.dto';
import { RefreshTokenDto } from './dto/refresh-token.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ActivateAccountDto } from './dto/activate-account.dto';
import { VerifyActivationTokenDto } from './dto/verify-activation-token.dto';
import { ClassSerializerInterceptor } from '@nestjs/common';
import { RefreshAuthGuard } from './guards/refresh-auth.guard';
import { AuthGuard } from './guards/auth.guard';
import { CurrentUser } from './decorators/current-user.decorators';

@Controller('auth')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthController {
  constructor(private authService: AuthService) {}

  @HttpCode(HttpStatus.OK)
  @Post('signin')
  async signIn(@Body() signInDto: SignInDto) {
    const tokens = await this.authService.signIn(signInDto);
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
        return { 
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token
    };
  }

  @Post('logout')
  async logout() {
    return { message: 'Logged out successfully' };
  }

  @UseGuards(AuthGuard)
  @HttpCode(HttpStatus.OK)
  @Post('change-password')
  async changePassword(
    @CurrentUser() user: { sub: number },
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.authService.changePassword(user.sub, changePasswordDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('activate')
  async activateAccount(@Body() activateAccountDto: ActivateAccountDto) {
    return this.authService.activateAccount(activateAccountDto);
  }

  @HttpCode(HttpStatus.OK)
  @Post('verify-activation-token')
  async verifyActivationToken(@Body() verifyTokenDto: VerifyActivationTokenDto) {
    return this.authService.verifyActivationToken(verifyTokenDto);
  }
}
