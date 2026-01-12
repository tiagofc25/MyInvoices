import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseGuards,
  NotFoundException,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { UserWithProfileDto } from './dto/user-with-profile.dto';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  /**
   * Récupère un utilisateur par son ID avec son profil
   * @param id - L'ID de l'utilisateur
   * @returns L'utilisateur avec son profil
   */
  @UseGuards(AuthGuard)
  @Get(':id')
  async getUserById(
    @Param('id', ParseIntPipe) id: number,
  ): Promise<UserWithProfileDto> {
    const user = await this.usersService.findByIdWithProfile(id);

    if (!user) {
      throw new NotFoundException(`Utilisateur avec l'ID ${id} non trouvé`);
    }

    // Supprimer le mot de passe de la réponse
    const { password, ...userWithoutPassword } = user;

    return {
      id: userWithoutPassword.id,
      email: userWithoutPassword.email,
      is_active: userWithoutPassword.is_active,
      userrole_id: userWithoutPassword.userrole_id,
      profile: user.profile
        ? {
            first_name: user.profile.first_name,
            last_name: user.profile.last_name,
            phone: user.profile.phone,
            company_role: user.profile.company_role,
            hire_date: user.profile.hire_date,
            profile_picture: user.profile.profile_picture,
            professional_email: user.profile.professional_email,
          }
        : null,
      created_at: userWithoutPassword.created_at,
      updated_at: userWithoutPassword.updated_at,
    };
  }
}

