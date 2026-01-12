import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { UsersService } from '../users/users.service';
import * as bcrypt from 'bcrypt';
import { User } from '../users/users.entity';
import { SignUpDto } from './dto/signup.dto';
import { SignInDto } from './dto/signin.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ActivateAccountDto } from './dto/activate-account.dto';
import { VerifyActivationTokenDto } from './dto/verify-activation-token.dto';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { RefreshTokenUserNotFoundException } from './exceptions/auth.exceptions';

export type AuthTokens = {
  access_token: string;
  refresh_token: string;
};

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  async signIn(signInDto: SignInDto): Promise<AuthTokens> {
    const { email, password } = signInDto;

    const user = await this.usersService.findOne(email);

    if (!user) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Email or password is incorrect');
    }

    return this.generateTokens(user);
  }

  async signUp(signUpDto: SignUpDto): Promise<User> {
    const { email, password } = signUpDto;

    const existingUser = await this.usersService.findOne(email);

    if (existingUser) {
      throw new BadRequestException('User already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    return this.usersService.create({
      email,
      password: hashedPassword,
    });
  }

  async refreshAccessToken(payload: { sub: number }): Promise<AuthTokens> {
    try {
      const user = await this.usersService.findById(payload.sub);

      if (!user || !user.is_active) {
        throw new RefreshTokenUserNotFoundException();
      }

      return this.generateTokens(user);
    } catch (error) {
      throw error;
    }
  }

  private generateTokens(user: User): AuthTokens {
    const payload = { sub: user.id };

    const access_token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_SECRET'),
      expiresIn: '5m',
    });

    const refresh_token = this.jwtService.sign(payload, {
      secret: this.configService.get<string>('JWT_REFRESH_SECRET'),
      expiresIn: '1d',
    });

    return { access_token, refresh_token };
  }

  async changePassword(
    userId: number,
    changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const { currentPassword, newPassword } = changePasswordDto;

    const user = await this.usersService.findById(userId);

    if (!user) {
      throw new UnauthorizedException('Utilisateur non trouvé');
    }

    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Le mot de passe actuel est incorrect');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.usersService.updatePassword(userId, hashedPassword);

    return { message: 'Mot de passe modifié avec succès' };
  }

  async activateAccount(activateAccountDto: ActivateAccountDto): Promise<AuthTokens> {
    const { token, password } = activateAccountDto;

    // Trouver l'utilisateur avec le token
    const user = await this.usersService.findByActivationToken(token);

    if (!user) {
      throw new BadRequestException('Token d\'activation invalide');
    }

    // Vérifier si le token n'est pas expiré
    if (user.token_expiry && new Date() > user.token_expiry) {
      throw new BadRequestException('Le lien d\'activation a expiré');
    }

    // Vérifier si le compte n'est pas déjà activé
    if (user.account_status === 'active') {
      throw new BadRequestException('Ce compte est déjà activé');
    }

    // Hash du mot de passe
    const hashedPassword = await bcrypt.hash(password, 10);

    // Activer l'utilisateur
    await this.usersService.activateUser(user.id, hashedPassword);

    // Créer un profil pour l'utilisateur
    await this.usersService.createProfileForUser(user.id);

    // Générer les tokens pour connecter automatiquement l'utilisateur
    const activatedUser = await this.usersService.findById(user.id);
    if (!activatedUser) {
      throw new BadRequestException('Erreur lors de l\'activation du compte');
    }

    return this.generateTokens(activatedUser);
  }

  /**
   * Vérifie la validité d'un token d'activation sans l'activer
   */
  async verifyActivationToken(verifyTokenDto: VerifyActivationTokenDto): Promise<{ valid: boolean; message: string }> {
    const { token } = verifyTokenDto;

    // Trouver l'utilisateur avec le token
    const user = await this.usersService.findByActivationToken(token);

    if (!user) {
      throw new BadRequestException('Token d\'activation invalide');
    }

    // Vérifier si le token n'est pas expiré
    if (user.token_expiry && new Date() > user.token_expiry) {
      throw new BadRequestException('Le lien d\'activation a expiré');
    }

    // Vérifier si le compte n'est pas déjà activé
    if (user.account_status === 'active') {
      throw new BadRequestException('Ce compte est déjà activé');
    }

    return {
      valid: true,
      message: 'Token valide'
    };
  }
}
