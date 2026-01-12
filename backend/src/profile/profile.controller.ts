import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, ParseIntPipe, ForbiddenException, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CurrentUser } from 'src/auth/decorators/current-user.decorators';
import type { JwtPayload } from 'src/auth/interfaces/jwt-payload.interface';

@Controller('profil')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  create(@Body() createProfileDto: CreateProfileDto) {
    return this.profileService.create(createProfileDto);
  }

  @Get()
  findAll() {
    return this.profileService.findAll();
  }

  @UseGuards(AuthGuard)
  @Get('/user/:userId')
  async getProfileByUserId(
    @Param('userId', ParseIntPipe) userId: number,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.profileService.findOneByUserId(userId);
  }

  @UseGuards(AuthGuard)
  @Get(':id')
  async getProfileById(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.profileService.findOne(id);
  }

  @UseGuards(AuthGuard)
  @Patch('/user/:userId')
  @UseInterceptors(FileInterceptor('profile_picture'))
  async update(
    @Param('userId', ParseIntPipe) userId: number,
    @Body() updateProfileDto: UpdateProfileDto,
    @UploadedFile() file?: any,
    @CurrentUser() user?: JwtPayload,
  ) {
    if (user && user.sub !== userId) {
      throw new ForbiddenException('Vous ne pouvez modifier que votre propre profil');
    }

    return this.profileService.update(userId, updateProfileDto, file);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.profileService.remove(+id);
  }
}
