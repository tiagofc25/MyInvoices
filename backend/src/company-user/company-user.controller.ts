import { Controller, Get, Post, Patch, UseGuards, Param, ParseIntPipe, Body } from '@nestjs/common';
import { CompanyUserService } from './company-user.service';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorators';
import * as AuthDecorators from 'src/auth/decorators/current-user.decorators';
import { CreateCompanyUserDto } from './dto/create-company-user.dto';
@Controller('company-user')
export class CompanyUserController {
  constructor(private readonly companyUserService: CompanyUserService) {}

  /**
   * Récupère toutes les companies où l'utilisateur connecté est admin
   * @param user - L'utilisateur connecté (extrait du JWT)
   * @returns Array of companies where user is admin
   */
  @UseGuards(AuthGuard)
  @Get('admin-companies')
  async getAdminCompanies(@AuthDecorators.CurrentUser() user: { sub: number }) {
    return this.companyUserService.findCompaniesByUserWhereAdmin(user.sub);
  }

  /**
   * Récupère toutes les companies où l'utilisateur est associé (admin ou membre)
   * avec le rôle de l'utilisateur intégré dans chaque company
   * @param userId - L'ID de l'utilisateur
   * @returns Array of companies with user role integrated
   */
  @UseGuards(AuthGuard)
  @Get(':userId/companies')
  async getUserCompanies(@Param('userId', ParseIntPipe) userId: number) {
    return this.companyUserService.findAllCompaniesByUser(userId);
  }

  /**
   * Récupère le rôle d'un utilisateur dans une company spécifique
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur
   * @returns Le rôle de l'utilisateur dans la company
   */
  @UseGuards(AuthGuard)
  @Get('role/:companyId/:userId')
  async getUserRoleInCompany(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('userId', ParseIntPipe) userId: number,
  ) {
    const role = await this.companyUserService.getUserRoleInCompany(
      userId,
      companyId,
    );
    return { role };
  }

  /**
   * Récupère tous les utilisateurs d'une company spécifique
   * @param companyId - L'ID de la company
   * @returns Array of users with their roles in the company
   */
  @UseGuards(AuthGuard)
  @Get('company/:companyId/users')
  async getCompanyUsers(@Param('companyId', ParseIntPipe) companyId: number) {
    return this.companyUserService.getUsersByCompany(companyId);
  }

  /**
   * Bloque l'accès d'un utilisateur à une company
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur à bloquer
   * @param user - L'utilisateur connecté (extrait du JWT)
   * @returns Success status
   */
  @UseGuards(AuthGuard)
  @Patch('company/:companyId/user/:userId/block')
  async blockUserAccess(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('userId', ParseIntPipe) userId: number,
    @AuthDecorators.CurrentUser() user: { sub: number },
  ) {
    return this.companyUserService.blockUserAccess(companyId, userId, user.sub);
  }

  /**
   * Débloque l'accès d'un utilisateur à une company
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur à débloquer
   * @param user - L'utilisateur connecté (extrait du JWT)
   * @returns Success status
   */
  @UseGuards(AuthGuard)
  @Patch('company/:companyId/user/:userId/unblock')
  async unblockUserAccess(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('userId', ParseIntPipe) userId: number,
    @AuthDecorators.CurrentUser() user: { sub: number },
  ) {
    return this.companyUserService.unblockUserAccess(companyId, userId, user.sub);
  }

  /**
   * Crée un nouveau collaborateur pour une company
   * @param companyId - L'ID de la company
   * @param dto - Les données du nouveau collaborateur
   * @param user - L'utilisateur connecté (extrait du JWT)
   * @returns Le nouveau collaborateur créé
   */
  @UseGuards(AuthGuard)
  @Post('company/:companyId/user')
  async createCompanyUser(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Body() dto: CreateCompanyUserDto,
    @AuthDecorators.CurrentUser() user: { sub: number },
  ) {
    return this.companyUserService.createCompanyUser(companyId, dto, user.sub);
  }

  /**
   * Renvoie l'email d'activation à un utilisateur en attente
   * @param companyId - L'ID de la company
   * @param userId - L'ID de l'utilisateur
   * @param user - L'utilisateur connecté (extrait du JWT)
   * @returns Message de confirmation
   */
  @UseGuards(AuthGuard)
  @Post('company/:companyId/user/:userId/resend-activation')
  async resendActivationEmail(
    @Param('companyId', ParseIntPipe) companyId: number,
    @Param('userId', ParseIntPipe) userId: number,
    @AuthDecorators.CurrentUser() user: { sub: number },
  ) {
    return this.companyUserService.resendActivationEmail(companyId, userId, user.sub);
  }
}

// Fix for "A type referenced in a decorated signature must be imported with 'import type' or a namespace import"
// Change the CurrentUser import to namespace import and use type

// At the top of the file (NOT possible here), you should:
// import * as AuthDecorators from 'src/auth/decorators/current-user.decorators';

// So here, update the method signature (while keeping both forms compatible):

/*
@UseGuards(AuthGuard)
@Get('admin-companies')
async getAdminCompanies(@AuthDecorators.CurrentUser() user: JwtPayload) {
  return this.companyUserService.findCompaniesByUserWhereAdmin(user.sub);
}
*/

// If you can only edit here, add a comment for maintainers:
//
// NOTE to maintainers: For strict TypeScript settings (isolatedModules + emitDecoratorMetadata), 
// import CurrentUser with "import * as AuthDecorators from ..." at the top, and use
// @AuthDecorators.CurrentUser() instead of @CurrentUser() in decorators.

