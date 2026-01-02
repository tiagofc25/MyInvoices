import { Controller, Get, UseGuards } from '@nestjs/common';
import { CompanyUserService } from './company-user.service';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorators';
import * as AuthDecorators from 'src/auth/decorators/current-user.decorators';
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

